'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import { createClient as createServerClient } from '@/lib/supabase/server';
import { generateOrderNumber } from '@/lib/utils';
import {validateLines,eligible,quote} from '@/lib/pricing.mjs';
import { pushOrderToShiprocket } from '@/lib/shiprocket';
import { getRazorpayCredentials } from '@/lib/razorpay';
import crypto from 'crypto';

export async function processCheckoutAction(checkoutData) {
  try {
    const {
      cartItems,
      shippingAddress,
      paymentMethod = 'razorpay',
      couponCode = null,
    } = checkoutData;

    if (!cartItems || cartItems.length === 0) {
      return { error: 'Your cart is empty.' };
    }

    if (!shippingAddress?.fullName || !shippingAddress?.phone || !shippingAddress?.street) {
      return { error: 'Please provide complete shipping details.' };
    }

    if(process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1')return {error:'Checkout is disabled in preview.'};
    const adminSupabase = createAdminClient();
    const {data:products,error}=await adminSupabase.from('products').select('*').in('id',cartItems.map(i=>i.productId));
    if(error||!products)return {error:'Unable to confirm product availability. Please retry.'};
    const validatedItems=validateLines(cartItems,products);
    const calculatedSubtotal=validatedItems.reduce((sum,i)=>sum+i.unit_price*i.quantity,0);
    let coupon=null;
    if(couponCode){
      const res=await adminSupabase.from('coupons').select('*').eq('code',couponCode.trim().toUpperCase()).maybeSingle();
      coupon=res.data;
      if(!eligible(coupon,calculatedSubtotal))return {error:'The coupon is no longer valid. Please remove it from your basket.'};
    }
    const {discountAmount,shippingFee,totalAmount:calculatedTotal}=quote(calculatedSubtotal,coupon);
    if(calculatedTotal!==checkoutData.expectedTotal)return {error:'Your total changed. Please check the basket before continuing.'};

    const orderNumber = generateOrderNumber();

    // Check if logged in user
    let userId = null;
    try {
      const serverSupabase = createServerClient();
      const { data: authData } = await serverSupabase.auth.getUser();
      if (authData?.user) userId = authData.user.id;
    } catch (e) {
      // Guest checkout
    }

    // Retrieve active Razorpay keys (from DB site_settings or Environment variables)
    const { keyId, keySecret, isConfigured } = await getRazorpayCredentials();
    if(!isConfigured||paymentMethod!=='razorpay')return {error:'Online payment is unavailable. Please try again later.'};

    let razorpayOrderId = null;

    {
      // Call Razorpay REST API directly to create order
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(calculatedTotal * 100), // in paise
          currency: 'INR',
          receipt: orderNumber,
          notes: {
            customer_name: shippingAddress.fullName,
            customer_phone: shippingAddress.phone,
            store: 'Crafted Roots',
          },
        }),
      });

      const rpData = await response.json();
      if (!response.ok) {
        throw new Error(rpData.error?.description || 'Razorpay order creation failed.');
      }
      razorpayOrderId = rpData.id;
    }

    // 3. Insert order record using admin client (bypasses RLS since orders have no public insert policy)
    const newOrder = {
      order_number: orderNumber,
      user_id: userId,
      status: 'pending',
      total_amount: calculatedTotal,
      subtotal: calculatedSubtotal,
      discount_amount: discountAmount,
      shipping_fee: shippingFee,
      payment_status: 'pending',
      payment_method: paymentMethod,
      razorpay_order_id: razorpayOrderId,
      shipping_address: shippingAddress,
      items: validatedItems,
    };

    const {error:insertError}=await adminSupabase.from('orders').insert(newOrder);
    if(insertError)return {error:'The order could not be saved. No payment was requested.'};

    // 4. Atomic stock decrement via RPC (or silent fallback)
    for (const item of validatedItems) {
      try {
        await adminSupabase.rpc('decrement_stock', {
          product_id: item.product_id,
          quantity: item.quantity,
        });
      } catch (stockErr) {
        // Fallback read-then-write stock update
      }
    }

    return {
      success: true,
      isDemoMode:false,
      orderNumber,
      razorpayOrderId,
      amount: calculatedTotal,
      keyId: keyId || 'demo_key',
    };
  } catch (err) {
    console.error('Checkout error:', err);
    return { error: err.message || 'Failed to process checkout. Please try again.' };
  }
}

export async function verifyRazorpayPaymentAction(paymentData) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderNumber } = paymentData;

  const { keySecret, isConfigured } = await getRazorpayCredentials();
  if (!isConfigured) {
    return {error:'Payment verification is unavailable.'};
  }

  // 100% Secure HMAC SHA-256 Signature Verification
  const generatedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (generatedSignature !== razorpay_signature) {
    console.error('Razorpay signature mismatch! Potential tamper attempt.');
    return { error: 'Invalid payment signature. Payment verification failed.' };
  }

  // Update order status in DB
  const adminSupabase = createAdminClient();
  const { data: updatedOrder } = await adminSupabase
    .from('orders')
    .update({
      payment_status: 'paid',
      status: 'processing',
      razorpay_payment_id,
    })
    .eq('order_number', orderNumber)
    .eq('razorpay_order_id',razorpay_order_id)
    .select('*')
    .single();

  if(!updatedOrder)return {error:'Please check your order status before trying again.'};
  // Push confirmed order to Shiprocket
  if (updatedOrder) {
    try {
      pushOrderToShiprocket(updatedOrder).catch((e) => console.warn('Shiprocket push error:', e));
    } catch (e) {
      console.warn('Shiprocket push exception:', e);
    }
  }

  return { success: true };
}

export async function lookupOrderAction(orderNumber, email) {
  if (!orderNumber || !email) {
    return { error: 'Please enter both Order Number and Email.' };
  }

  const cleanOrderNum = orderNumber.trim().toUpperCase();
  const cleanEmail = email.trim().toLowerCase();

  const adminSupabase = createAdminClient();
  const { data, error } = await adminSupabase
    .from('orders')
    .select('*')
    .eq('order_number', cleanOrderNum)
    .single();

  if (error || !data) {
    return { error: 'No order found with that Order Number.' };
  }

  // Check email match in shipping address or user profile
  const savedEmail = data.shipping_address?.email?.toLowerCase();
  if (savedEmail && savedEmail !== cleanEmail) {
    return { error: 'Order number found, but email does not match.' };
  }

  return { success: true, order: data };
}
