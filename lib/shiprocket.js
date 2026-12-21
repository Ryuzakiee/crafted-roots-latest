'use server';

import { createAdminClient } from '@/lib/supabase/admin';

// In-memory token cache
let cachedToken = null;
let tokenExpiresAt = 0;

const SHIPROCKET_API_BASE = 'https://apiv2.shiprocket.in/v1/external';

/**
 * Retrieve Shiprocket credentials from Environment Variables or Supabase site_settings
 */
export async function getShiprocketCredentials() {
  const envEmail = process.env.SHIPROCKET_EMAIL;
  const envPassword = process.env.SHIPROCKET_PASSWORD;
  const envPickup = process.env.SHIPROCKET_PICKUP_LOCATION || 'home';

  if (envEmail && envPassword) {
    return {
      email: envEmail.trim(),
      password: envPassword.trim(),
      pickupLocation: envPickup.trim(),
      autoPush: true,
    };
  }

  // Fallback to Supabase site_settings
  try {
    const supabase = createAdminClient();
    const { data } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
    if (data?.shiprocket_email && data?.shiprocket_password) {
      return {
        email: data.shiprocket_email.trim(),
        password: data.shiprocket_password.trim(),
        pickupLocation: data.shiprocket_pickup_location?.trim() || 'home',
        autoPush: data.shiprocket_auto_push !== false,
      };
    }
  } catch (e) {
    console.warn('Failed to load Shiprocket credentials from DB', e);
  }

  return {
    email: envEmail || '',
    password: envPassword || '46zUSelJ3TMKXp#09dUWyk&o#Dd#auqY',
    pickupLocation: envPickup || 'home',
    autoPush: true,
  };
}

/**
 * Generate / retrieve cached Shiprocket JWT Auth Token
 */
export async function getShiprocketAuthToken(customCredentials = null) {
  const now = Date.now();
  if (cachedToken && tokenExpiresAt > now + 60000) {
    return { token: cachedToken };
  }

  const credentials = customCredentials || await getShiprocketCredentials();
  if (!credentials.email || !credentials.password) {
    return { error: 'Shiprocket email or password not configured.' };
  }

  try {
    const response = await fetch(`${SHIPROCKET_API_BASE}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.token) {
      const errMsg = data.message || (typeof data === 'string' ? data : 'Shiprocket login authentication failed.');
      return { error: errMsg };
    }

    cachedToken = data.token;
    // Cache for 5 days (Shiprocket tokens are valid up to 10 days)
    tokenExpiresAt = now + 5 * 24 * 60 * 60 * 1000;

    return { token: cachedToken };
  } catch (err) {
    console.error('Shiprocket auth error:', err);
    return { error: err.message || 'Unable to connect to Shiprocket API.' };
  }
}

/**
 * Push an order directly to Shiprocket API and create fulfillment order automatically
 */
export async function pushOrderToShiprocket(order) {
  try {
    const credentials = await getShiprocketCredentials();
    const auth = await getShiprocketAuthToken(credentials);

    if (auth.error) {
      console.warn('Shiprocket push skipped:', auth.error);
      return { error: auth.error };
    }

    const shipping = order.shipping_address || {};
    const fullName = (shipping.fullName || shipping.full_name || order.customer_name || 'Valued Patron').trim();
    const nameParts = fullName.split(' ');
    const firstName = nameParts[0] || 'Patron';
    const lastName = nameParts.slice(1).join(' ') || 'Customer';

    // Clean phone number (extract last 10 digits)
    const rawPhone = String(shipping.phone || order.phone || '9876543210').replace(/\D/g, '');
    const cleanPhone = rawPhone.length > 10 ? rawPhone.slice(-10) : (rawPhone || '9876543210');

    // Clean pin code (extract 6 digits)
    const rawPincode = String(shipping.postalCode || shipping.postal_code || shipping.pincode || '520001').replace(/\D/g, '');
    const cleanPincode = rawPincode.slice(0, 6) || '520001';

    // Format current date in YYYY-MM-DD HH:mm
    const dateObj = order.created_at ? new Date(order.created_at) : new Date();
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    const hours = String(dateObj.getHours()).padStart(2, '0');
    const minutes = String(dateObj.getMinutes()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day} ${hours}:${minutes}`;

    // Map ordered items
    const rawItems = Array.isArray(order.items) ? order.items : [];
    const orderItems = rawItems.map((it, idx) => {
      const unitPrice = Math.round(Number(it.unit_price || it.price || 500));
      return {
        name: (it.name || `Crafted Roots Item ${idx + 1}`).substring(0, 100),
        sku: (it.slug || it.product_id || `CR-SKU-${idx + 1}`).substring(0, 50),
        units: parseInt(it.quantity || '1', 10),
        selling_price: unitPrice,
        discount: 0,
        tax: 0,
        hsn: 4420, // Indian HSN for Handicrafts / Wooden artware
      };
    });

    if (orderItems.length === 0) {
      orderItems.push({
        name: 'Handcrafted Heritage Art Piece',
        sku: 'CR-HERITAGE-ART',
        units: 1,
        selling_price: Math.round(Number(order.total_amount || 999)),
        discount: 0,
        tax: 0,
        hsn: 4420,
      });
    }

    const isPrepaid = order.payment_method !== 'cod' && (order.payment_status === 'paid' || order.payment_status === 'pending');
    const paymentMethod = isPrepaid ? 'Prepaid' : 'COD';
    const subTotal = Math.round(Number(order.total_amount || order.subtotal || 999));

    const payload = {
      order_id: String(order.order_number || `CR-${Date.now()}`),
      order_date: formattedDate,
      pickup_location: credentials.pickupLocation || 'home',
      channel_id: '',
      comment: 'Crafted Roots Artisan GI Handicrafts Order',
      billing_customer_name: firstName,
      billing_last_name: lastName,
      billing_address: (shipping.street || 'Heritage Handicrafts Lane').substring(0, 100),
      billing_address_2: '',
      billing_city: (shipping.city || 'Vijayawada').substring(0, 50),
      billing_pincode: cleanPincode,
      billing_state: (shipping.state || 'Andhra Pradesh').substring(0, 50),
      billing_country: 'India',
      billing_email: (shipping.email || order.email || 'artisans@craftedroots.in').toLowerCase().trim(),
      billing_phone: cleanPhone,
      shipping_is_billing: true,
      order_items: orderItems,
      payment_method: paymentMethod,
      shipping_charges: Number(order.shipping_fee || 0),
      giftwrap_charges: 0,
      transaction_charges: 0,
      total_discount: Number(order.discount_amount || 0),
      sub_total: subTotal,
      length: 15,
      breadth: 15,
      height: 10,
      weight: 0.5, // 500g average craft package weight
    };

    const response = await fetch(`${SHIPROCKET_API_BASE}/orders/create/adhoc`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${auth.token}`,
      },
      body: JSON.stringify(payload),
    });

    const resData = await response.json();

    if (!response.ok || (resData.status_code && resData.status_code >= 400)) {
      const errMsg = resData.message || (typeof resData.errors === 'object' ? JSON.stringify(resData.errors) : 'Shiprocket order creation rejected.');
      console.warn('Shiprocket order creation error:', errMsg);
      return { error: errMsg, payload };
    }

    const shiprocketOrderId = resData.order_id || resData.data?.order_id;
    const shipmentId = resData.shipment_id || resData.data?.shipment_id;
    const awbCode = resData.awb_code || resData.data?.awb_code || '';

    // Update order record in Supabase with Shiprocket tracking metadata
    try {
      const supabase = createAdminClient();
      const updateData = {
        notes: `Shiprocket Order #${shiprocketOrderId || ''} (Shipment: ${shipmentId || ''})`,
      };
      if (awbCode) {
        updateData.tracking_number = awbCode;
        updateData.tracking_url = `https://shiprocket.co/tracking/${awbCode}`;
      }
      await supabase.from('orders').update(updateData).eq('order_number', order.order_number);
    } catch (dbErr) {
      console.warn('Failed to update order tracking in Supabase', dbErr);
    }

    return {
      success: true,
      shiprocketOrderId,
      shipmentId,
      awbCode,
      status: resData.status || 'NEW',
      raw: resData,
    };
  } catch (err) {
    console.error('Shiprocket push unexpected error:', err);
    return { error: err.message || 'Failed to communicate with Shiprocket.' };
  }
}

/**
 * Test Shiprocket Connection with custom credentials
 */
export async function testShiprocketConnectionAction(email, password, pickupLocation = 'home') {
  if (!email || !password) {
    return { error: 'Please provide both Shiprocket email and password.' };
  }

  const res = await getShiprocketAuthToken({ email, password });
  if (res.error) {
    return { error: res.error };
  }

  return { success: true, message: 'Connected to Shiprocket API successfully!' };
}
