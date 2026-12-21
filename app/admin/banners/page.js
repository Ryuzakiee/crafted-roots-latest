'use client';

import { useState, useEffect } from 'react';
import ImageCropUpload from '@/components/admin/ImageCropUpload';
import { saveBannerAction } from '@/lib/actions/admin';
import { INITIAL_BANNERS } from '@/lib/seed-data';
import { createClient } from '@/lib/supabase/client';
import { Image as ImageIcon, Plus, Check } from 'lucide-react';

export default function AdminBannersPage() {
  const [banners, setBanners] = useState(INITIAL_BANNERS);
  const [selectedBanner, setSelectedBanner] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchBanners = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('banners')
        .select('*')
        .order('sort_order', { ascending: true });
      if (!error && data && data.length > 0) {
        setBanners(data);
      }
    } catch (e) {
      console.warn('Failed to load banners from DB', e);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const handleEdit = (b) => {
    setSelectedBanner(b);
    setImageUrl(b.image_url);
  };

  const handleCreateNew = () => {
    setSelectedBanner({});
    setImageUrl('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const form = e.target;
    const formData = new FormData(form);
    formData.append('image_url', imageUrl);

    const res = await saveBannerAction(formData);
    setLoading(false);

    if (res?.error) {
      setMessage(`Error: ${res.error}`);
    } else {
      setMessage('Hero Banner saved successfully!');
      if (selectedBanner.id) {
        setBanners(banners.map((b) => (b.id === selectedBanner.id ? { ...b, image_url: imageUrl, title: formData.get('title') } : b)));
      } else {
        setBanners([...banners, { id: `b_${Date.now()}`, title: formData.get('title'), image_url: imageUrl }]);
      }
      setSelectedBanner(null);
      fetchBanners();
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-turmeric-dark block">
            Hero Carousel Management
          </span>
          <h1 className="font-display font-black text-2xl text-bark">Hero Banners & 16:9 Widescreen Cropper</h1>
        </div>
        <button
          onClick={handleCreateNew}
          className="px-5 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Hero Banner
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Banner list */}
        <div className="lg:col-span-7 space-y-4">
          {banners.map((b) => (
            <div
              key={b.id}
              className="bg-paper p-4 rounded-2xl border border-sand-border shadow-xs flex items-center gap-4 justify-between"
            >
              <div className="flex items-center gap-3">
                <img
                  src={b.image_url}
                  alt={b.title}
                  className="w-20 h-12 object-cover rounded-xl bg-sand border shrink-0"
                />
                <div>
                  <h3 className="font-display font-bold text-base text-bark">{b.title}</h3>
                  <p className="text-xs text-ink-muted line-clamp-1">{b.subtitle}</p>
                </div>
              </div>
              <button
                onClick={() => handleEdit(b)}
                className="px-3.5 py-1.5 bg-sand text-bark font-bold text-xs rounded-pill hover:bg-turmeric-surface hover:text-turmeric-dark transition border border-sand-border"
              >
                Edit & Crop
              </button>
            </div>
          ))}
        </div>

        {/* Edit Form */}
        {selectedBanner && (
          <div className="lg:col-span-5 bg-paper p-6 rounded-3xl border-2 border-turmeric shadow-2xl space-y-4 animate-in fade-in">
            <h3 className="font-display font-bold text-lg text-bark border-b border-sand-border pb-3">
              {selectedBanner.id ? `Edit Banner: ${selectedBanner.title}` : 'New Hero Banner'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {selectedBanner.id && <input type="hidden" name="id" value={selectedBanner.id} />}

              <div>
                <label className="block text-xs font-bold text-bark mb-1">Banner Title *</label>
                <input
                  type="text"
                  name="title"
                  required
                  defaultValue={selectedBanner.title || ''}
                  placeholder="e.g. Hand-Carved Kondapalli Wooden Toys"
                  className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-bark mb-1">Subtitle</label>
                <textarea
                  name="subtitle"
                  rows="2"
                  defaultValue={selectedBanner.subtitle || ''}
                  placeholder="Supporting text for hero carousel slide..."
                  className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-bark mb-1">CTA Text</label>
                  <input
                    type="text"
                    name="cta_text"
                    defaultValue={selectedBanner.cta_text || 'Explore Craft'}
                    className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-bark mb-1">CTA Link</label>
                  <input
                    type="text"
                    name="cta_link"
                    defaultValue={selectedBanner.cta_link || '/shop'}
                    className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl font-mono"
                  />
                </div>
              </div>

              {/* 16:9 Widescreen Aspect Ratio Cropper for Hero Banners */}
              <ImageCropUpload
                label="Hero Banner Image (16:9 Widescreen Cropper)"
                value={imageUrl}
                onChange={(url) => setImageUrl(url)}
                aspect={16 / 9}
                targetWidth={1600}
                targetHeight={900}
                recommendedText="Recommended: 1600 × 900 px (16:9 Widescreen Ratio)"
              />

              {message && (
                <p className="text-xs text-peacock font-bold bg-peacock-surface p-2.5 rounded-xl border border-peacock-light flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> {message}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedBanner(null)}
                  className="px-4 py-2 text-xs font-bold text-ink-muted bg-sand rounded-pill"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md"
                >
                  {loading ? 'Saving...' : 'Save Banner'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
