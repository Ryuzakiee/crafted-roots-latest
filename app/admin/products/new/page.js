'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ImageCropUpload from '@/components/admin/ImageCropUpload';
import { saveProductAction } from '@/lib/actions/admin';
import { createClient } from '@/lib/supabase/client';
import { INITIAL_CATEGORIES } from '@/lib/seed-data';
import { ArrowLeft, Save, Plus, Trash2, Tag, Sparkles, Check } from 'lucide-react';

export default function AdminNewProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);

  // Form State
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [stock, setStock] = useState('25');
  const [craftStory, setCraftStory] = useState('');
  const [origin, setOrigin] = useState('Kondapalli Village, Andhra Pradesh');
  const [material, setMaterial] = useState('Tella Poniki Wood & Natural Botanical Dyes');
  const [badge, setBadge] = useState('GI Tagged Heritage');

  // Media (Up to 5 images/videos)
  const [images, setImages] = useState([
    'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80'
  ]);

  // Tags System (Min 5, Max 100)
  const [tags, setTags] = useState([
    'Kondapalli',
    'Wooden Toys',
    'GI Tagged',
    'Andhra Handicrafts',
    'Hand Painted',
    'Vegetable Dyes'
  ]);
  const [tagInput, setTagInput] = useState('');

  // Variants
  const [variants, setVariants] = useState([]);
  const [variantLabel, setVariantLabel] = useState('Option Size / Color');
  const [variantOptions, setVariantOptions] = useState([]);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function loadCategories() {
      try {
        const supabase = createClient();
        const { data } = await supabase.from('categories').select('*').order('sort_order', { ascending: true });
        if (data && data.length > 0) {
          setCategories(data);
          setCategoryId(data[0].id);
        } else if (INITIAL_CATEGORIES.length > 0) {
          setCategoryId(INITIAL_CATEGORIES[0].id);
        }
      } catch (e) {
        console.warn('Failed to load categories', e);
      }
    }
    loadCategories();
  }, []);

  const handleAddImageSlot = () => {
    if (images.length < 5) {
      setImages([...images, 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80']);
    }
  };

  const handleUpdateImage = (url, index) => {
    const updated = [...images];
    updated[index] = url;
    setImages(updated);
  };

  const handleRemoveImage = (index) => {
    if (images.length > 1) {
      setImages(images.filter((_, i) => i !== index));
    }
  };

  // Tags Handlers
  const handleAddTag = (e) => {
    e?.preventDefault();
    const cleaned = tagInput.trim().replace(/,/g, '');
    if (cleaned && !tags.includes(cleaned) && tags.length < 100) {
      setTags([...tags, cleaned]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (tags.length < 5) {
      setErrorMsg(`Please add at least 5 tags (Current: ${tags.length}). Tags power search and customer recommendations!`);
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('category_id', categoryId);
    formData.append('description', description);
    formData.append('price', price);
    if (salePrice) formData.append('sale_price', salePrice);
    formData.append('stock', stock);
    formData.append('craft_story', craftStory);
    formData.append('origin', origin);
    formData.append('material', material);
    formData.append('badge', badge);
    formData.append('images', JSON.stringify(images));
    formData.append('tags', JSON.stringify(tags));
    formData.append('variants', JSON.stringify(variants));

    const res = await saveProductAction(formData);
    setLoading(false);

    if (res?.error) {
      setErrorMsg(`Error: ${res.error}`);
    } else {
      router.push('/admin/products');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-body">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 text-xs font-bold text-bark hover:text-turmeric"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Products List
        </Link>
        <span className="text-xs font-bold uppercase tracking-wider text-turmeric-dark">
          Artisan Product Creator
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal space-y-6">
          <h2 className="font-display font-black text-xl text-bark border-b border-sand-border pb-3">
            Product Core Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-8">
              <label className="block text-xs font-bold text-bark mb-1">Product Title / Craft Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Kondapalli Ambari Elephant Set"
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-bold"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="block text-xs font-bold text-bark mb-1">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-bold"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-bark mb-1">Product Short Description *</label>
            <textarea
              required
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Hand-carved from Tella Poniki wood with natural vegetable dyes by master artisans..."
              className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-bark mb-1">Price (₹) *</label>
              <input
                type="number"
                required
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="1499"
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-bark mb-1">Original Price (₹)</label>
              <input
                type="number"
                step="0.01"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                placeholder="1899"
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-bark mb-1">Initial Stock Units *</label>
              <input
                type="number"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl font-mono font-bold text-center"
              />
            </div>
          </div>
        </div>

        {/* Product Media Manager (1:1 Aspect Ratio Crop & Upload) */}
        <div className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal space-y-6">
          <div className="flex items-center justify-between border-b border-sand-border pb-3">
            <div>
              <h2 className="font-display font-black text-xl text-bark">Product Media Gallery</h2>
              <p className="text-xs text-ink-muted">Add up to 5 high-resolution cropped photos or video links.</p>
            </div>
            {images.length < 5 && (
              <button
                type="button"
                onClick={handleAddImageSlot}
                className="px-3 py-1.5 bg-turmeric text-white text-xs font-bold rounded-pill hover:bg-turmeric-dark transition flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Image Slot
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {images.map((img, idx) => (
              <div key={idx} className="relative bg-sand p-3 rounded-2xl border border-sand-border space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-bark">
                  <span>Photo #{idx + 1} {idx === 0 ? '(Main Cover)' : ''}</span>
                  {images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="text-vermilion hover:underline text-[11px]"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <ImageCropUpload
                  label=""
                  value={img}
                  onChange={(url) => handleUpdateImage(url, idx)}
                  aspect={1}
                  targetWidth={1000}
                  targetHeight={1000}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Product Tags Manager (Min 5, Max 100) */}
        <div className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal space-y-4">
          <div className="flex items-center justify-between border-b border-sand-border pb-3">
            <div>
              <h2 className="font-display font-black text-xl text-bark flex items-center gap-2">
                <Tag className="w-5 h-5 text-turmeric" /> Product Tags ({tags.length} Added) *
              </h2>
              <p className="text-xs text-ink-muted">
                Add <strong>minimum 5 tags</strong> (maximum 100). Tags are used to power smart product recommendations on product pages!
              </p>
            </div>
            <span className={`text-xs font-bold px-3 py-1 rounded-full ${tags.length >= 5 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
              {tags.length >= 5 ? '✓ Meets Min 5 Tags' : `Needs ${5 - tags.length} More Tag(s)`}
            </span>
          </div>

          {/* Tag Input */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter tag (e.g. Kondapalli, Wooden Toy, GI Certified, Hand Carved)..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              className="flex-1 px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="px-4 py-2.5 bg-turmeric text-white text-xs font-bold rounded-xl hover:bg-turmeric-dark transition shadow-xs"
            >
              + Add Tag
            </button>
          </div>

          {/* Tags Pills Cloud */}
          <div className="flex flex-wrap gap-2 pt-2">
            {tags.map((t, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sand text-bark font-bold text-xs rounded-full border border-sand-border shadow-xs"
              >
                #{t}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(t)}
                  className="w-4 h-4 rounded-full bg-sand-dark text-ink-muted hover:text-vermilion hover:bg-vermilion-light flex items-center justify-center text-xs"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Craft Story & Origin Badges */}
        <div className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal space-y-4">
          <h2 className="font-display font-black text-xl text-bark border-b border-sand-border pb-3">
            Heritage Craft Legacy
          </h2>

          <div>
            <label className="block text-xs font-bold text-bark mb-1">Artisan Craft Story / Technique</label>
            <textarea
              rows="3"
              value={craftStory}
              onChange={(e) => setCraftStory(e.target.value)}
              placeholder="e.g. Hand-carved in Kondapalli by master artisan families using soft Tella Poniki wood..."
              className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-bark mb-1">Origin Village / Region</label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-bark mb-1">Wood / Material</label>
              <input
                type="text"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-bark mb-1">GI Badge Label</label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl font-bold"
              />
            </div>
          </div>
        </div>

        {errorMsg && (
          <p className="text-xs text-vermilion font-bold bg-vermilion-surface p-3 rounded-xl border border-vermilion-light">
            {errorMsg}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Link
            href="/admin/products"
            className="px-5 py-3 bg-sand text-bark font-bold text-xs rounded-pill hover:bg-sand-dark transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-lg flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Creating Product...' : 'Publish Product to Store'}
          </button>
        </div>
      </form>
    </div>
  );
}
