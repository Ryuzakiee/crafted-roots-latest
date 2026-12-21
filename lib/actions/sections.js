'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

function isValidUUID(str) {
  if (!str || typeof str !== 'string') return false;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str.trim());
}

export async function saveHomeSectionAction(formData) {
  const supabase = createAdminClient();

  const id = formData.get('id');
  const title = formData.get('title');
  const subtitle = formData.get('subtitle');
  const section_type = formData.get('section_type');
  const color_theme = formData.get('color_theme') || 'turmeric';
  const banner_image_url = formData.get('banner_image_url') || null;
  const targetOrder = parseInt(formData.get('sort_order') || '1', 10);
  const is_active = formData.get('is_active') !== 'false';

  const itemsJson = formData.get('items');
  const items = itemsJson ? JSON.parse(itemsJson) : [];

  const payload = {
    title,
    subtitle,
    section_type,
    color_theme,
    banner_image_url,
    items,
    sort_order: targetOrder,
    is_active
  };

  let error;
  if (id && isValidUUID(id)) {
    const res = await supabase.from('home_sections').update(payload).eq('id', id);
    error = res.error;
  } else {
    const res = await supabase.from('home_sections').insert([payload]);
    error = res.error;
  }

  if (error) return { error: error.message };

  // Re-index all sections cleanly so order numbers are 1, 2, 3... without data corruption
  const { data: allSecs } = await supabase
    .from('home_sections')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (allSecs) {
    for (let i = 0; i < allSecs.length; i++) {
      const s = allSecs[i];
      if (s.sort_order !== i + 1) {
        await supabase.from('home_sections').update({ sort_order: i + 1 }).eq('id', s.id);
      }
    }
  }

  revalidatePath('/');
  revalidatePath('/admin/sections');
  return { success: true };
}

export async function swapHomeSectionOrderAction(id1, order1, id2, order2) {
  const supabase = createAdminClient();
  if (isValidUUID(id1)) {
    await supabase.from('home_sections').update({ sort_order: order2 }).eq('id', id1);
  }
  if (isValidUUID(id2)) {
    await supabase.from('home_sections').update({ sort_order: order1 }).eq('id', id2);
  }

  revalidatePath('/');
  revalidatePath('/admin/sections');
  return { success: true };
}

export async function deleteHomeSectionAction(id) {
  const supabase = createAdminClient();
  if (!isValidUUID(id)) return { success: true };

  const { error } = await supabase.from('home_sections').delete().eq('id', id);
  if (error) return { error: error.message };

  revalidatePath('/');
  revalidatePath('/admin/sections');
  return { success: true };
}
