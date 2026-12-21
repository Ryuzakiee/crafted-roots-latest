'use server';

import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Retrieve Razorpay credentials from Environment Variables or Supabase site_settings
 */
export async function getRazorpayCredentials() {
  const envKeyId = process.env.RAZORPAY_KEY_ID;
  const envKeySecret = process.env.RAZORPAY_KEY_SECRET;

  if (envKeyId && envKeySecret) {
    return {
      keyId: envKeyId.trim(),
      keySecret: envKeySecret.trim(),
      isConfigured: true,
    };
  }

  // Fallback to Supabase site_settings
  try {
    const supabase = createAdminClient();
    const { data } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
    if (data?.razorpay_key_id && data?.razorpay_key_secret) {
      return {
        keyId: data.razorpay_key_id.trim(),
        keySecret: data.razorpay_key_secret.trim(),
        isConfigured: true,
      };
    }
  } catch (e) {
    console.warn('Failed to load Razorpay credentials from DB', e);
  }

  return {
    keyId: envKeyId || '',
    keySecret: envKeySecret || '',
    isConfigured: Boolean(envKeyId && envKeySecret),
  };
}

/**
 * Test Razorpay connection with Key ID and Key Secret
 */
export async function testRazorpayConnectionAction(keyId, keySecret) {
  if (!keyId || !keySecret) {
    return { error: 'Please enter both Razorpay Key ID and Key Secret.' };
  }

  try {
    const cleanKeyId = keyId.trim();
    const cleanKeySecret = keySecret.trim();
    const authHeader = Buffer.from(`${cleanKeyId}:${cleanKeySecret}`).toString('base64');

    // Test credentials by querying Razorpay API orders endpoint
    const response = await fetch('https://api.razorpay.com/v1/orders?count=1', {
      method: 'GET',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    if (!response.ok) {
      const errMsg = data.error?.description || data.error?.message || 'Invalid Razorpay API credentials.';
      return { error: errMsg };
    }

    return {
      success: true,
      message: `Connected successfully to Razorpay! (${cleanKeyId.startsWith('rzp_live') ? 'LIVE Mode' : 'TEST Mode'})`,
    };
  } catch (err) {
    console.error('Razorpay test error:', err);
    return { error: err.message || 'Unable to connect to Razorpay API.' };
  }
}
