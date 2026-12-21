'use client';

import { useState } from 'react';
import { INITIAL_COUPONS } from '@/lib/seed-data';
import { saveCouponAction } from '@/lib/actions/admin';
import { Tag, Plus, Check } from 'lucide-react';
import { formatINR } from '@/lib/utils';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState(INITIAL_COUPONS);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleEdit = (c) => setSelected(c);
  const handleCreateNew = () => setSelected({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const formData = new FormData(e.target);
    const res = await saveCouponAction(formData);
    setLoading(false);

    if (res?.error) {
      setMessage(`Error: ${res.error}`);
    } else {
      setMessage('Coupon saved successfully!');
      setSelected(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-turmeric-dark block">
            Promotions & Discounts
          </span>
          <h1 className="font-display font-black text-2xl text-bark">Coupons Management</h1>
        </div>
        <button
          onClick={handleCreateNew}
          className="px-5 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Create Coupon
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          {coupons.map((c) => (
            <div
              key={c.id}
              className="bg-paper p-4 rounded-2xl border border-sand-border shadow-xs flex items-center justify-between"
            >
              <div>
                <span className="font-mono font-bold text-base text-bark tracking-wider block">
                  {c.code}
                </span>
                <span className="text-xs text-turmeric-dark font-semibold">
                  {c.discount_type === 'percent' ? `${c.discount_value}% OFF` : `Flat ${formatINR(c.discount_value)} OFF`}
                  {c.min_order_amount > 0 && ` (Min ₹${c.min_order_amount})`}
                </span>
              </div>
              <button
                onClick={() => handleEdit(c)}
                className="px-3.5 py-1.5 bg-sand text-bark font-bold text-xs rounded-pill hover:bg-turmeric-surface hover:text-turmeric-dark transition border border-sand-border"
              >
                Edit Code
              </button>
            </div>
          ))}
        </div>

        {selected && (
          <div className="lg:col-span-5 bg-paper p-6 rounded-3xl border-2 border-turmeric shadow-2xl space-y-4 animate-in fade-in">
            <h3 className="font-display font-bold text-lg text-bark border-b border-sand-border pb-3">
              {selected.id ? `Edit Coupon: ${selected.code}` : 'New Discount Coupon'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {selected.id && <input type="hidden" name="id" value={selected.id} />}

              <div>
                <label className="block text-xs font-bold text-bark mb-1">Coupon Code *</label>
                <input
                  type="text"
                  name="code"
                  required
                  defaultValue={selected.code || ''}
                  placeholder="e.g. HERITAGE10"
                  className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-mono uppercase font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-bark mb-1">Discount Type</label>
                  <select
                    name="discount_type"
                    defaultValue={selected.discount_type || 'percent'}
                    className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-bark mb-1">Discount Value *</label>
                  <input
                    type="number"
                    name="discount_value"
                    required
                    step="1"
                    defaultValue={selected.discount_value || ''}
                    placeholder="10"
                    className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-bark mb-1">Min Order Amount (₹)</label>
                  <input
                    type="number"
                    name="min_order_amount"
                    defaultValue={selected.min_order_amount || 0}
                    className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-bark mb-1">Max Total Uses</label>
                  <input
                    type="number"
                    name="max_uses"
                    defaultValue={selected.max_uses || 500}
                    className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-bold"
                  />
                </div>
              </div>

              {message && (
                <p className="text-xs text-peacock font-bold bg-peacock-surface p-2.5 rounded-xl border border-peacock-light flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> {message}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 text-xs font-bold text-ink-muted bg-sand rounded-pill"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md"
                >
                  {loading ? 'Saving...' : 'Save Coupon'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
