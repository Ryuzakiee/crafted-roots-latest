'use client';

import { useState, useEffect } from 'react';
import ImageCropUpload from '@/components/admin/ImageCropUpload';
import { saveCategoryAction } from '@/lib/actions/admin';
import { INITIAL_CATEGORIES } from '@/lib/seed-data';
import { createClient } from '@/lib/supabase/client';
import { Layers, Plus, Save, Edit, Check } from 'lucide-react';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [selectedCat, setSelectedCat] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchCategories = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });
      if (!error && data && data.length > 0) {
        setCategories(data);
      }
    } catch (e) {
      console.warn('Failed to load categories from DB', e);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleEdit = (cat) => {
    setSelectedCat(cat);
    setImageUrl(cat.image_url);
  };

  const handleCreateNew = () => {
    setSelectedCat({});
    setImageUrl('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const form = e.target;
    const formData = new FormData(form);
    formData.append('image_url', imageUrl);

    const res = await saveCategoryAction(formData);
    setLoading(false);

    if (res?.error) {
      setMessage(`Error: ${res.error}`);
    } else {
      setMessage('Category saved successfully!');
      if (selectedCat.id) {
        setCategories(categories.map((c) => (c.id === selectedCat.id ? { ...c, image_url: imageUrl, name: formData.get('name') } : c)));
      } else {
        setCategories([...categories, { id: `c_${Date.now()}`, name: formData.get('name'), image_url: imageUrl }]);
      }
      setSelectedCat(null);
      fetchCategories();
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-turmeric-dark block">
            Craft Line Categories
          </span>
          <h1 className="font-display font-black text-2xl text-bark">Categories & 1:1 Square Cropper</h1>
        </div>
        <button
          onClick={handleCreateNew}
          className="px-5 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Categories list left */}
        <div className="lg:col-span-7 space-y-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-paper p-4 rounded-2xl border border-sand-border shadow-xs flex items-center gap-4 justify-between"
            >
              <div className="flex items-center gap-3">
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  className="w-14 h-14 object-cover rounded-xl bg-sand border shrink-0"
                />
                <div>
                  <h3 className="font-display font-bold text-base text-bark">{cat.name}</h3>
                  <p className="text-xs text-ink-muted line-clamp-1">{cat.description}</p>
                </div>
              </div>
              <button
                onClick={() => handleEdit(cat)}
                className="px-3.5 py-1.5 bg-sand text-bark font-bold text-xs rounded-pill hover:bg-turmeric-surface hover:text-turmeric-dark transition border border-sand-border"
              >
                Edit & Crop
              </button>
            </div>
          ))}
        </div>

        {/* Edit Form Right */}
        {selectedCat && (
          <div className="lg:col-span-5 bg-paper p-6 rounded-3xl border-2 border-turmeric shadow-2xl space-y-4 animate-in fade-in">
            <h3 className="font-display font-bold text-lg text-bark border-b border-sand-border pb-3">
              {selectedCat.id ? `Edit Category: ${selectedCat.name}` : 'New Craft Line Category'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {selectedCat.id && <input type="hidden" name="id" value={selectedCat.id} />}

              <div>
                <label className="block text-xs font-bold text-bark mb-1">Category Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  defaultValue={selectedCat.name || ''}
                  placeholder="e.g. Kondapalli Toys"
                  className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-bark mb-1">Description</label>
                <textarea
                  name="description"
                  rows="3"
                  defaultValue={selectedCat.description || ''}
                  placeholder="Explain the GI craft line..."
                  className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric"
                />
              </div>

              {/* 1:1 Aspect Ratio Cropper */}
              <ImageCropUpload
                label="Category Picture (1:1 Square Cropper)"
                value={imageUrl}
                onChange={(url) => setImageUrl(url)}
                aspect={1}
                targetWidth={800}
                targetHeight={800}
                recommendedText="Recommended: 800 × 800 px (1:1 Square Ratio)"
              />

              {message && (
                <p className="text-xs text-peacock font-bold bg-peacock-surface p-2.5 rounded-xl border border-peacock-light flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> {message}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedCat(null)}
                  className="px-4 py-2 text-xs font-bold text-ink-muted bg-sand rounded-pill"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md"
                >
                  {loading ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
