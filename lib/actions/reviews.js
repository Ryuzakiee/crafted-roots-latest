'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function submitReviewAction(formData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const product_id = formData.get('product_id');
  const user_name = formData.get('user_name');
  const rating = parseInt(formData.get('rating') || '5', 10);
  const comment = formData.get('comment');

  if (!product_id || !comment || !user_name) {
    return { error: 'Please complete all required fields.' };
  }

  // Reviews default to unapproved until moderated
  const { error } = await supabase.from('reviews').insert([{
    product_id,
    user_id: user?.id || null,
    user_name,
    rating,
    comment,
    is_approved: false
  }]);

  if (error) return { error: error.message };

  return { success: true, message: 'Thank you! Your review has been submitted for moderation.' };
}

export async function moderateReviewAction(reviewId, approveStatus) {
  const supabase = createClient();
  const { error } = await supabase
    .from('reviews')
    .update({ is_approved: approveStatus })
    .eq('id', reviewId);

  if (error) return { error: error.message };

  revalidatePath('/admin/reviews');
  revalidatePath('/product/[slug]', 'page');
  return { success: true };
}

export async function deleteReviewAction(reviewId) {
  const supabase = createClient();
  const { error } = await supabase.from('reviews').delete().eq('id', reviewId);

  if (error) return { error: error.message };

  revalidatePath('/admin/reviews');
  return { success: true };
}
