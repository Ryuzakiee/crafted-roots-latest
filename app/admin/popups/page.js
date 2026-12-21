'use client';

import { useState, useEffect } from 'react';
import ImageCropUpload from '@/components/admin/ImageCropUpload';
import { INITIAL_POPUPS } from '@/lib/seed-data';
import { savePopupAction, deletePopupAction } from '@/lib/actions/admin';
import { createClient } from '@/lib/supabase/client';
import { MessageCircle, Plus, Check, Clock, Trash2 } from 'lucide-react';

export default function AdminPopupsPage() {
  const [popups, setPopups] = useState(INITIAL_POPUPS);
  const [selected, setSelected] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [delaySeconds, setDelaySeconds] = useState(5);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchPopups = async () => {
    try {
      const supabase = createClient();
      const { data } = await supabase.from('popups').select('*').order('created_at', { ascending: false });
      if (data && data.length > 0) setPopups(data);
    } catch (e) {
      console.warn('Failed to fetch popups', e);
    }
  };

  useEffect(() => {
    fetchPopups();
  }, []);

  const handleEdit = (p) => {
    setSelected(p);
    setImageUrl(p.image_url || '');
    setDelaySeconds(p.delay_seconds ?? 5);
  };

  const handleCreateNew = () => {
    setSelected({});
    setImageUrl('https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=600&q=80');
    setDelaySeconds(5);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this popup modal offer?')) {
      await deletePopupAction(id);
      setPopups(popups.filter((p) => p.id !== id));
      setSelected(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const formData = new FormData(e.target);
    formData.set('image_url', imageUrl);
    formData.set('delay_seconds', delaySeconds.toString());

    const res = await savePopupAction(formData);
    setLoading(false);

    if (res?.error) {
      setMessage(`Error: ${res.error}`);
    } else {
      setMessage('Popup configured and saved successfully!');
      setSelected(null);
      fetchPopups();
    }
  };

  return (
    <div className="space-y-6 font-body">
      <div className="bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-turmeric-dark block">
            Timed Offer Modals
          </span>
          <h1 className="font-display font-black text-2xl text-bark">Offer Popups & Delay Manager</h1>
          <p className="text-xs text-ink-muted mt-1">Configure timed promo popups, custom coupon codes, and time delays for storefront visitors.</p>
        </div>
        <button
          onClick={handleCreateNew}
          className="px-5 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" /> Add New Popup
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          {popups.map((p) => (
            <div key={p.id} className="bg-paper p-4 rounded-2xl border border-sand-border shadow-xs flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={p.image_url} alt={p.title} className="w-14 h-14 object-cover rounded-xl bg-sand border border-sand-border shrink-0" />
                <div>
                  <h3 className="font-bold text-sm text-bark">{p.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-turmeric-dark font-semibold font-mono uppercase bg-turmeric-surface px-2 py-0.5 rounded-md border border-turmeric/20">
                      Code: {p.coupon_code || 'SPECIAL10'}
                    </span>
                    <span className="text-xs text-ink-muted font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-turmeric" /> {p.delay_seconds ?? 5}s delay
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEdit(p)}
                  className="px-3.5 py-1.5 bg-sand text-bark font-bold text-xs rounded-pill hover:bg-turmeric-surface border border-sand-border"
                >
                  Configure
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="p-1.5 text-ink-muted hover:text-vermilion"
                  title="Delete Popup"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {selected && (
          <div className="lg:col-span-5 bg-paper p-6 rounded-3xl border-2 border-turmeric shadow-2xl space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-sand-border pb-3">
              <h3 className="font-display font-bold text-lg text-bark">
                {selected.id ? 'Configure Offer Popup' : 'Create New Offer Popup'}
              </h3>
              <button onClick={() => setSelected(null)} className="text-xs font-bold text-ink-muted">Close</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {selected.id && <input type="hidden" name="id" value={selected.id} />}

              <div>
                <label className="block text-xs font-bold text-bark mb-1">Modal Headline *</label>
                <input
                  type="text"
                  name="title"
                  required
                  defaultValue={selected.title || ''}
                  placeholder="e.g. Welcome Heirloom Offer! 10% Off"
                  className="w-full px-3.5 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-bark mb-1">Subtitle / Offer Description</label>
                <textarea
                  name="description"
                  rows="2"
                  defaultValue={selected.description || ''}
                  placeholder="e.g. Subscribe to our artisan newsletter and enjoy ₹200 off your first order."
                  className="w-full px-3.5 py-2 text-xs bg-sand border border-sand-border rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-bark mb-1">Coupon Code to Present</label>
                <input
                  type="text"
                  name="coupon_code"
                  defaultValue={selected.coupon_code || ''}
                  placeholder="HERITAGE10"
                  className="w-full px-3.5 py-2 text-xs bg-sand border border-sand-border rounded-xl font-mono uppercase font-bold"
                />
              </div>

              {/* Popup Time Delay Setting */}
              <div>
                <label className="block text-xs font-bold text-bark mb-1">
                  Time Delay Before Displaying (Seconds) *
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={delaySeconds}
                    onChange={(e) => setDelaySeconds(parseInt(e.target.value || '5', 10))}
                    className="w-28 px-3.5 py-2 text-xs bg-sand border border-sand-border rounded-xl font-mono font-bold focus:border-turmeric"
                  />
                  <span className="text-xs text-ink-muted">seconds after page load</span>
                </div>
                <div className="flex gap-2 mt-2">
                  {[3, 5, 10, 15, 30].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setDelaySeconds(s)}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition ${
                        delaySeconds === s
                          ? 'bg-turmeric text-white border-turmeric'
                          : 'bg-sand text-bark border-sand-border hover:bg-sand-dark'
                      }`}
                    >
                      {s}s
                    </button>
                  ))}
                </div>
              </div>

              <ImageCropUpload
                label="Popup Offer Photo (1:1 Cropper)"
                value={imageUrl}
                onChange={(url) => setImageUrl(url)}
                aspect={1}
                targetWidth={600}
                targetHeight={600}
              />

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
                  className="px-6 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md"
                >
                  {loading ? 'Saving...' : 'Save Popup Settings'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
