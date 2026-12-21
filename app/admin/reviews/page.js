'use client';

import { useState } from 'react';
import { INITIAL_REVIEWS, INITIAL_PRODUCTS } from '@/lib/seed-data';
import { moderateReviewAction, deleteReviewAction } from '@/lib/actions/reviews';
import { Star, CheckCircle, XCircle, Trash2, MessageSquare } from 'lucide-react';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);

  const handleApprove = async (id, approveStatus) => {
    await moderateReviewAction(id, approveStatus);
    setReviews(
      reviews.map((r) => (r.id === id ? { ...r, is_approved: approveStatus } : r))
    );
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this customer review?')) {
      await deleteReviewAction(id);
      setReviews(reviews.filter((r) => r.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-turmeric-dark block">
            Customer Feedback Queue
          </span>
          <h1 className="font-display font-black text-2xl text-bark">Review Moderation Queue</h1>
        </div>
        <span className="bg-turmeric-light text-turmeric-dark font-bold text-xs px-3 py-1 rounded-pill">
          {reviews.filter((r) => !r.is_approved).length} Pending Approval
        </span>
      </div>

      <div className="bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal space-y-4">
        {reviews.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <MessageSquare className="w-10 h-10 text-turmeric mx-auto opacity-70" />
            <h3 className="font-display font-bold text-lg text-bark">No Product Reviews Submitted Yet</h3>
            <p className="text-xs text-ink-muted">Customer reviews submitted on product detail pages will appear here for moderation.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-body">
              <thead>
                <tr className="border-b border-sand-border text-ink-muted font-bold uppercase text-[10px]">
                  <th className="py-3 px-3">Product</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Rating</th>
                  <th className="py-3 px-3">Comment</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-border">
                {reviews.map((rev) => {
                  const prod = INITIAL_PRODUCTS.find((p) => p.id === rev.product_id);
                  return (
                    <tr key={rev.id} className="hover:bg-sand/60 transition">
                      <td className="py-3 px-3 font-bold text-bark max-w-xs truncate">
                        {prod?.name || 'Heritage Craft'}
                      </td>
                      <td className="py-3 px-3 font-semibold text-bark">{rev.user_name}</td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-0.5 text-turmeric font-bold">
                          <Star className="w-3.5 h-3.5 fill-turmeric" /> {rev.rating} / 5
                        </div>
                      </td>
                      <td className="py-3 px-3 text-ink-muted max-w-md line-clamp-2">
                        {rev.comment}
                      </td>
                      <td className="py-3 px-3">
                        {rev.is_approved ? (
                          <span className="bg-emerald-100 text-emerald-800 font-bold text-[10px] px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Approved
                          </span>
                        ) : (
                          <span className="bg-amber-100 text-amber-800 font-bold text-[10px] px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                            Pending Moderation
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {!rev.is_approved ? (
                            <button
                              onClick={() => handleApprove(rev.id, true)}
                              className="px-3 py-1 bg-emerald-600 text-white font-bold text-[11px] rounded-pill hover:bg-emerald-700 transition"
                            >
                              Approve
                            </button>
                          ) : (
                            <button
                              onClick={() => handleApprove(rev.id, false)}
                              className="px-3 py-1 bg-sand text-ink-muted font-bold text-[11px] rounded-pill hover:bg-amber-100 hover:text-amber-800 transition"
                            >
                              Unapprove
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(rev.id)}
                            className="p-1 text-ink-muted hover:text-vermilion"
                            title="Delete review"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
