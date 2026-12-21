import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createAdminClient } from '@/lib/supabase/admin';
import { pushOrderToShiprocket } from '@/lib/shiprocket';

export async function POST(req) {
  try {
    const key_secret = process.env.RAZORPAY_KEY_SECRET;

    if (!key_secret) {
      return NextResponse.json(
        { error: 'Razorpay Key Secret is not configured on server.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      order_number,
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'Missing required signature verification parameters.' },
        { status: 400 }
      );
    }

    // Standard Razorpay HMAC-SHA256 Signature Verification
    const generated_signature = crypto
      .createHmac('sha256', key_secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generated_signature !== razorpay_signature) {
      console.error('Razorpay signature mismatch! Potential tamper attempt.');
      return NextResponse.json(
        { error: 'Invalid payment signature. Payment verification failed.' },
        { status: 400 }
      );
    }

    // Update Order in database if order_number provided
    if (order_number) {
      try {
        const supabase = createAdminClient();
        const { data: updatedOrder } = await supabase
          .from('orders')
          .update({
            payment_status: 'paid',
            status: 'processing',
            razorpay_payment_id,
            razorpay_order_id,
          })
          .eq('order_number', order_number)
          .select('*')
          .maybeSingle();

        if (updatedOrder) {
          // Push confirmed order to Shiprocket
          pushOrderToShiprocket(updatedOrder).catch((e) =>
            console.warn('Shiprocket push warning:', e)
          );
        }
      } catch (dbErr) {
        console.warn('DB order update warning:', dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Payment verified successfully.',
      payment_id: razorpay_payment_id,
      order_id: razorpay_order_id,
    });
  } catch (error) {
    console.error('Razorpay verify-payment error:', error);
    return NextResponse.json(
      { error: error.message || 'Payment verification failed.' },
      { status: 500 }
    );
  }
}
