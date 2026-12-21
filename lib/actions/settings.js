'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

export async function updateSiteSettingsAction(formData) {
  const supabase = createAdminClient();

  const store_name = formData.get('store_name');
  const tagline = formData.get('tagline');
  const logo_url = formData.get('logo_url');
  const active_theme = formData.get('active_theme') || 'turmeric';
  const announcement_text = formData.get('announcement_text');
  const is_announcement_active = formData.get('is_announcement_active') === 'true';
  const contact_email = formData.get('contact_email');
  const contact_phone = formData.get('contact_phone');
  const whatsapp_number = formData.get('whatsapp_number');
  const address = formData.get('address');
  const shipping_flat_rate = parseFloat(formData.get('shipping_flat_rate') || '99');
  const free_shipping_threshold = parseFloat(formData.get('free_shipping_threshold') || '1499');
  const enable_cod = formData.get('enable_cod') === 'true';

  // Base payload that matches existing schema
  const basePayload = {
    id: 1,
    store_name,
    tagline,
    logo_url,
    active_theme,
    announcement_text,
    is_announcement_active,
    contact_email,
    contact_phone,
    whatsapp_number,
    address,
    shipping_flat_rate,
    free_shipping_threshold,
    enable_cod,
    updated_at: new Date().toISOString(),
  };

  // Optional integration fields
  const shiprocket_email = formData.get('shiprocket_email');
  const shiprocket_password = formData.get('shiprocket_password');
  const shiprocket_pickup_location = formData.get('shiprocket_pickup_location') || 'home';
  const shiprocket_auto_push = formData.get('shiprocket_auto_push') === 'true';
  const razorpay_key_id = formData.get('razorpay_key_id');
  const razorpay_key_secret = formData.get('razorpay_key_secret');

  const fullPayload = {
    ...basePayload,
    shiprocket_email,
    shiprocket_password,
    shiprocket_pickup_location,
    shiprocket_auto_push,
    razorpay_key_id,
    razorpay_key_secret,
  };

  // Attempt saving with full integration columns
  let { error } = await supabase.from('site_settings').upsert(fullPayload);

  // If a column is missing in Supabase schema cache, gracefully save base payload
  if (error && (error.message?.includes('column') || error.message?.includes('schema cache'))) {
    console.warn('Falling back to base site_settings schema:', error.message);
    const retryRes = await supabase.from('site_settings').upsert(basePayload);
    if (retryRes.error) return { error: retryRes.error.message };
  } else if (error) {
    return { error: error.message };
  }

  revalidatePath('/', 'layout');
  revalidatePath('/admin/settings');
  revalidatePath('/admin/themes');
  return { success: true, message: 'Settings saved successfully!' };
}

export async function updateActiveThemeAction(themeName) {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from('site_settings')
    .upsert({ id: 1, active_theme: themeName, updated_at: new Date().toISOString() });

  if (error) return { error: error.message };

  revalidatePath('/', 'layout');
  revalidatePath('/admin/themes');
  return { success: true };
}
