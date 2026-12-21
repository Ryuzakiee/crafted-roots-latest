'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

function isValidUUID(str) {
  if (!str || typeof str !== 'string') return false;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str.trim());
}

function getAdminDb() {
  return createAdminClient();
}

// Helper to resolve valid Category UUID
async function resolveValidCategoryId(supabase, rawCategoryId) {
  if (!rawCategoryId || typeof rawCategoryId !== 'string' || rawCategoryId.trim() === '') {
    return null;
  }

  if (isValidUUID(rawCategoryId)) {
    const { data } = await supabase.from('categories').select('id').eq('id', rawCategoryId.trim()).maybeSingle();
    if (data?.id) return data.id;
  }

  let slug = rawCategoryId;
  if (rawCategoryId === 'cat-kondapalli') slug = 'kondapalli-toys';
  if (rawCategoryId === 'cat-etikoppaka') slug = 'etikoppaka-toys';
  if (rawCategoryId === 'cat-mysore') slug = 'mysore-agarbatti';

  const { data: catBySlug } = await supabase.from('categories').select('id').eq('slug', slug).maybeSingle();
  if (catBySlug?.id) return catBySlug.id;

  const { data: firstCat } = await supabase.from('categories').select('id').limit(1).maybeSingle();
  return firstCat?.id || null;
}

// ==========================================
// PRODUCTS CRUD
// ==========================================
export async function saveProductAction(formData) {
  const supabase = getAdminDb();

  const id = formData.get('id');
  const name = formData.get('name');
  const rawCategoryId = formData.get('category_id');
  const description = formData.get('description');
  const price = parseFloat(formData.get('price'));
  const sale_price = formData.get('sale_price') ? parseFloat(formData.get('sale_price')) : null;
  const stock = parseInt(formData.get('stock') || '0', 10);
  const craft_story = formData.get('craft_story');
  const origin = formData.get('origin');
  const material = formData.get('material');
  const badge = formData.get('badge');
  const is_featured = formData.get('is_featured') === 'true';
  const is_active = formData.get('is_active') !== 'false';

  const imagesJson = formData.get('images');
  const variantsJson = formData.get('variants');
  const tagsJson = formData.get('tags');

  const images = imagesJson ? JSON.parse(imagesJson) : [];
  const variants = variantsJson ? JSON.parse(variantsJson) : [];
  const tags = tagsJson ? JSON.parse(tagsJson) : [];

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  const category_id = await resolveValidCategoryId(supabase, rawCategoryId);

  const payload = {
    name,
    slug,
    category_id,
    description,
    price,
    sale_price,
    stock,
    images,
    variants,
    tags,
    craft_story,
    origin,
    material,
    badge,
    is_featured,
    is_active,
  };

  let error;
  if (id && isValidUUID(id)) {
    const res = await supabase.from('products').update(payload).eq('id', id);
    error = res.error;
  } else {
    const res = await supabase.from('products').insert([payload]);
    error = res.error;
  }

  if (error) return { error: error.message };

  revalidatePath('/admin/products');
  revalidatePath('/shop');
  revalidatePath('/');
  return { success: true };
}

export async function deleteProductAction(id) {
  const supabase = getAdminDb();
  if (!isValidUUID(id)) return { success: true };

  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) return { error: error.message };

  revalidatePath('/admin/products');
  revalidatePath('/shop');
  return { success: true };
}

// ==========================================
// CATEGORIES CRUD
// ==========================================
export async function saveCategoryAction(formData) {
  const supabase = getAdminDb();

  const id = formData.get('id');
  const name = formData.get('name');
  const description = formData.get('description');
  const image_url = formData.get('image_url');
  const sort_order = parseInt(formData.get('sort_order') || '0', 10);
  const is_active = formData.get('is_active') !== 'false';

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

  const payload = { name, slug, description, image_url, sort_order, is_active };

  let error;
  if (id && isValidUUID(id)) {
    const res = await supabase.from('categories').update(payload).eq('id', id);
    error = res.error;
  } else {
    const resSlug = await supabase.from('categories').update(payload).eq('slug', slug).select();
    if (resSlug.error || !resSlug.data || resSlug.data.length === 0) {
      const resIns = await supabase.from('categories').insert([payload]);
      error = resIns.error;
    } else {
      error = resSlug.error;
    }
  }

  if (error) return { error: error.message };

  revalidatePath('/admin/categories');
  revalidatePath('/');
  revalidatePath('/shop');
  return { success: true };
}

// ==========================================
// BANNERS CRUD
// ==========================================
export async function saveBannerAction(formData) {
  const supabase = getAdminDb();

  const id = formData.get('id');
  const title = formData.get('title');
  const subtitle = formData.get('subtitle');
  const image_url = formData.get('image_url');
  const cta_text = formData.get('cta_text') || 'Explore Craft';
  const cta_link = formData.get('cta_link') || '/shop';
  const theme_style = formData.get('theme_style') || 'turmeric';
  const sort_order = parseInt(formData.get('sort_order') || '0', 10);
  const is_active = formData.get('is_active') !== 'false';

  const payload = { title, subtitle, image_url, cta_text, cta_link, theme_style, sort_order, is_active };

  let error;
  if (id && isValidUUID(id)) {
    const res = await supabase.from('banners').update(payload).eq('id', id);
    error = res.error;
  } else {
    const res = await supabase.from('banners').insert([payload]);
    error = res.error;
  }

  if (error) return { error: error.message };

  revalidatePath('/admin/banners');
  revalidatePath('/');
  return { success: true };
}

// ==========================================
// ORDER MANAGEMENT
// ==========================================
export async function updateOrderStatusAction(orderId, status, trackingNumber = null, trackingUrl = null, notes = null) {
  const supabase = getAdminDb();
  if (!isValidUUID(orderId)) return { error: 'Invalid order ID' };

  const payload = { status };
  if (trackingNumber !== null) payload.tracking_number = trackingNumber;
  if (trackingUrl !== null) payload.tracking_url = trackingUrl;
  if (notes !== null) payload.notes = notes;

  const { error } = await supabase.from('orders').update(payload).eq('id', orderId);
  if (error) return { error: error.message };

  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath('/account');
  return { success: true };
}

// ==========================================
// COUPONS CRUD
// ==========================================
export async function saveCouponAction(formData) {
  const supabase = getAdminDb();

  const id = formData.get('id');
  const code = formData.get('code').toUpperCase().trim();
  const discount_type = formData.get('discount_type');
  const discount_value = parseFloat(formData.get('discount_value'));
  const min_order_amount = parseFloat(formData.get('min_order_amount') || '0');
  const max_uses = parseInt(formData.get('max_uses') || '100', 10);
  const is_active = formData.get('is_active') !== 'false';

  const payload = { code, discount_type, discount_value, min_order_amount, max_uses, is_active };

  let error;
  if (id && isValidUUID(id)) {
    const res = await supabase.from('coupons').update(payload).eq('id', id);
    error = res.error;
  } else {
    const res = await supabase.from('coupons').insert([payload]);
    error = res.error;
  }

  if (error) return { error: error.message };

  revalidatePath('/admin/coupons');
  return { success: true };
}

// ==========================================
// POPUPS CRUD
// ==========================================
export async function savePopupAction(formData) {
  const supabase = getAdminDb();

  const id = formData.get('id');
  const title = formData.get('title');
  const description = formData.get('description');
  const image_url = formData.get('image_url');
  const coupon_code = formData.get('coupon_code') ? formData.get('coupon_code').toUpperCase().trim() : null;
  const delay_seconds = parseInt(formData.get('delay_seconds') || '5', 10);
  const is_active = formData.get('is_active') !== 'false';

  const payload = { title, description, image_url, coupon_code, delay_seconds, is_active };

  let error;
  if (id && isValidUUID(id)) {
    const res = await supabase.from('popups').update(payload).eq('id', id);
    error = res.error;
  } else {
    const res = await supabase.from('popups').insert([payload]);
    error = res.error;
  }

  if (error) return { error: error.message };

  revalidatePath('/admin/popups');
  revalidatePath('/');
  return { success: true };
}

export async function deletePopupAction(id) {
  const supabase = getAdminDb();
  if (!isValidUUID(id)) return { success: true };

  const { error } = await supabase.from('popups').delete().eq('id', id);
  if (error) return { error: error.message };

  revalidatePath('/admin/popups');
  revalidatePath('/');
  return { success: true };
}
