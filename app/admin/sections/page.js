'use client';

import { useState, useEffect } from 'react';
import { saveHomeSectionAction, deleteHomeSectionAction, swapHomeSectionOrderAction } from '@/lib/actions/sections';
import { saveCategoryAction } from '@/lib/actions/admin';
import { createClient } from '@/lib/supabase/client';
import ImageCropUpload from '@/components/admin/ImageCropUpload';
import { getImageUrl } from '@/lib/utils';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from '@/lib/seed-data';
import { LayoutGrid, Plus, Edit, Trash2, Layers, Check, Sparkles, Search, Palette, Image as ImageIcon, ShoppingBag, FolderPlus, ArrowUp, ArrowDown } from 'lucide-react';

export default function AdminHomeSectionsPage() {
  const [sections, setSections] = useState([]);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);

  const [selectedSection, setSelectedSection] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Controlled Form Inputs
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [sectionType, setSectionType] = useState('category_callout');
  const [colorTheme, setColorTheme] = useState('turmeric');
  const [sortOrder, setSortOrder] = useState(1);
  const [bannerImageUrl, setBannerImageUrl] = useState('');
  const [selectedItemIds, setSelectedItemIds] = useState([]);

  // Search filter for products
  const [productSearchQuery, setProductSearchQuery] = useState('');

  // Category Quick-Create Modal state
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatImage, setNewCatImage] = useState('https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Story Banner state
  const [storyImage, setStoryImage] = useState('https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80');
  const [storyBadge, setStoryBadge] = useState('GI Certified Direct Artisan Collective');
  const [storyText, setStoryText] = useState('Rooted in 400 Years of Indian Craft Legacy. In the quiet villages of Kondapalli and Etikoppaka, master artisan families hand-carve soft Tella Poniki wood.');
  const [storyCtaText, setStoryCtaText] = useState('Read Artisan Manifesto');
  const [storyCtaLink, setStoryCtaLink] = useState('/about');

  const fetchAllData = async () => {
    try {
      const supabase = createClient();
      const [secRes, catRes, prodRes] = await Promise.all([
        supabase.from('home_sections').select('*').order('sort_order', { ascending: true }),
        supabase.from('categories').select('*').order('sort_order', { ascending: true }),
        supabase.from('products').select('*').order('created_at', { ascending: false })
      ]);

      if (!secRes.error && secRes.data) setSections(secRes.data);
      if (!catRes.error && catRes.data && catRes.data.length > 0) setCategories(catRes.data);
      if (!prodRes.error && prodRes.data && prodRes.data.length > 0) setProducts(prodRes.data);
    } catch (e) {
      console.warn('Failed to fetch home sections', e);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleEdit = (sec) => {
    setSelectedSection(sec);
    setTitle(sec.title || '');
    setSubtitle(sec.subtitle || '');
    setSectionType(sec.section_type || 'category_callout');
    setColorTheme(sec.color_theme || 'turmeric');
    setSortOrder(sec.sort_order ?? (sections.length + 1));
    setBannerImageUrl(sec.banner_image_url || '');

    if (sec.section_type === 'story_banner' && sec.items && sec.items.length > 0) {
      const st = sec.items[0];
      setStoryImage(st.image_url || '');
      setStoryBadge(st.badge || '');
      setStoryText(st.body_text || '');
      setStoryCtaText(st.cta_text || 'Explore Craft');
      setStoryCtaLink(st.cta_link || '/shop');
    } else if (Array.isArray(sec.items)) {
      setSelectedItemIds(sec.items);
    } else {
      setSelectedItemIds([]);
    }
  };

  const handleCreateNew = () => {
    setSelectedSection({});
    setTitle('');
    setSubtitle('');
    setSectionType('category_callout');
    setColorTheme('turmeric');
    setSortOrder(sections.length + 1);
    setBannerImageUrl('');
    setSelectedItemIds([]);
  };

  const toggleItemSelection = (id) => {
    setSelectedItemIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this home section?')) {
      await deleteHomeSectionAction(id);
      setSections(sections.filter((s) => s.id !== id));
      setSelectedSection(null);
    }
  };

  const handleMoveOrder = async (index, direction) => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const sec1 = sections[index];
    const sec2 = sections[targetIndex];

    const order1 = sec1.sort_order ?? (index + 1);
    const order2 = sec2.sort_order ?? (targetIndex + 1);

    await swapHomeSectionOrderAction(sec1.id, order1, sec2.id, order2);
    fetchAllData();
  };

  const handleQuickCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const slug = newCatName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const formData = new FormData();
    formData.append('name', newCatName);
    formData.append('slug', slug);
    formData.append('image_url', newCatImage);
    formData.append('description', newCatDesc || 'Heritage Indian handicraft category');
    formData.append('is_active', 'true');

    const res = await saveCategoryAction(formData);
    if (!res?.error) {
      setShowCategoryModal(false);
      setNewCatName('');
      setNewCatDesc('');
      fetchAllData();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const formData = new FormData();
    if (selectedSection?.id) formData.append('id', selectedSection.id);
    formData.append('title', title);
    formData.append('subtitle', subtitle);
    formData.append('section_type', sectionType);
    formData.append('color_theme', colorTheme);
    formData.append('sort_order', sortOrder.toString());
    formData.append('banner_image_url', bannerImageUrl);

    let itemsPayload = selectedItemIds;
    if (sectionType === 'story_banner') {
      itemsPayload = [
        {
          image_url: storyImage,
          badge: storyBadge,
          body_text: storyText,
          cta_text: storyCtaText,
          cta_link: storyCtaLink
        }
      ];
    }
    formData.append('items', JSON.stringify(itemsPayload));

    const res = await saveHomeSectionAction(formData);
    setLoading(false);

    if (res?.error) {
      setMessage(`Error: ${res.error}`);
    } else {
      setMessage('Home Page Section saved & reordered successfully!');
      setSelectedSection(null);
      fetchAllData();
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name?.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
      p.slug?.toLowerCase().includes(productSearchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 font-body">
      <div className="bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-turmeric-dark block">
            Homepage Architecture
          </span>
          <h1 className="font-display font-black text-2xl text-bark">Home Page Sections & Reordering</h1>
          <p className="text-xs text-ink-muted mt-1">
            Create custom sections, optional top divider hero banners, card themes, and display sequence.
          </p>
        </div>
        <button
          onClick={handleCreateNew}
          className="px-5 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md flex items-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" /> Create New Section
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sections List */}
        <div className="lg:col-span-6 space-y-4">
          <h3 className="font-display font-bold text-lg text-bark flex items-center gap-2">
            <Layers className="w-5 h-5 text-turmeric" /> Active Sections Sequence ({sections.length} Sections)
          </h3>

          {sections.length === 0 ? (
            <div className="bg-paper p-8 rounded-3xl border border-sand-border text-center space-y-3">
              <Sparkles className="w-8 h-8 text-turmeric mx-auto" />
              <h4 className="font-display font-bold text-base text-bark">No Custom Sections Created Yet</h4>
              <p className="text-xs text-ink-muted">Click "Create New Section" to build Hot Picks, Category Callouts, or Story Banners.</p>
            </div>
          ) : (
            sections.map((sec, idx) => (
              <div
                key={sec.id}
                className="bg-paper p-5 rounded-2xl border border-sand-border shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-turmeric text-white font-mono font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
                      #{sec.sort_order ?? (idx + 1)}
                    </span>
                    <div>
                      <h4 className="font-display font-bold text-base text-bark">{sec.title}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-sand text-bark border border-sand-border">
                          {sec.section_type.replace('_', ' ')} • {sec.color_theme}
                        </span>
                        {sec.banner_image_url && (
                          <span className="text-[10px] font-bold text-peacock bg-peacock-surface px-2 py-0.5 rounded-full">
                            + Top Hero Banner
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Fixed Up/Down arrow swapping */}
                    <button
                      onClick={() => handleMoveOrder(idx, 'up')}
                      disabled={idx === 0}
                      className="p-1.5 text-bark bg-sand hover:bg-sand-dark rounded-lg border border-sand-border disabled:opacity-40"
                      title="Move Up in Order"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleMoveOrder(idx, 'down')}
                      disabled={idx === sections.length - 1}
                      className="p-1.5 text-bark bg-sand hover:bg-sand-dark rounded-lg border border-sand-border disabled:opacity-40"
                      title="Move Down in Order"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleEdit(sec)}
                      className="px-3 py-1.5 bg-sand text-bark font-bold text-xs rounded-pill hover:bg-turmeric-surface hover:text-turmeric-dark transition border border-sand-border ml-1"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(sec.id)}
                      className="p-1.5 text-ink-muted hover:text-vermilion"
                      title="Delete Section"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {sec.subtitle && (
                  <p className="text-xs text-ink-muted line-clamp-1">{sec.subtitle}</p>
                )}
              </div>
            ))
          )}
        </div>

        {/* Section Form */}
        {selectedSection && (
          <div className="lg:col-span-6 bg-paper p-6 sm:p-8 rounded-3xl border-2 border-turmeric shadow-2xl space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-sand-border pb-3">
              <h3 className="font-display font-bold text-lg text-bark">
                {selectedSection.id ? `Edit Section: ${selectedSection.title}` : 'New Home Page Section'}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedSection(null)}
                className="text-xs font-bold text-ink-muted hover:text-bark"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Title & Subtitle controlled inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-9">
                  <label className="block text-xs font-bold text-bark mb-1">Section Title (Header Divider) *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Today's Hot Picks & Bestsellers"
                    className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-bold"
                  />
                </div>

                {/* Display Sort Order Input */}
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-bark mb-1">Display Order *</label>
                  <input
                    type="number"
                    min="1"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(parseInt(e.target.value || '1', 10))}
                    className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl font-mono font-bold focus:border-turmeric text-center"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-bark mb-1">Section Subtitle / Description</label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. Handpicked GI-certified heirlooms directly from master artisans"
                  className="w-full px-3.5 py-2.5 text-xs bg-sand border border-sand-border rounded-xl"
                />
              </div>

              {/* Optional Section Top Hero Divider Banner */}
              <div className="p-4 bg-sand rounded-2xl border border-sand-border space-y-2">
                <label className="block text-xs font-bold text-bark">
                  Optional Section Top Divider Hero Banner Image (16:9 Widescreen)
                </label>
                <p className="text-[11px] text-ink-muted">
                  Admin choice: Add a full-width hero banner image right above this section to create visually distinct craft zones.
                </p>
                <ImageCropUpload
                  label="Divider Banner Photo"
                  value={bannerImageUrl}
                  onChange={(url) => setBannerImageUrl(url)}
                  aspect={2.8}
                  targetWidth={1600}
                  targetHeight={600}
                />
              </div>

              {/* Section Type Selector */}
              <div>
                <label className="block text-xs font-bold text-bark mb-1">Section Feature Type *</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSectionType('category_callout')}
                    className={`p-3 rounded-xl text-xs font-bold transition border flex flex-col items-center gap-1 ${
                      sectionType === 'category_callout'
                        ? 'bg-turmeric text-white border-turmeric shadow-sm'
                        : 'bg-sand text-bark border-sand-border hover:bg-turmeric-surface'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                    <span>Category Callouts</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSectionType('product_display')}
                    className={`p-3 rounded-xl text-xs font-bold transition border flex flex-col items-center gap-1 ${
                      sectionType === 'product_display'
                        ? 'bg-turmeric text-white border-turmeric shadow-sm'
                        : 'bg-sand text-bark border-sand-border hover:bg-turmeric-surface'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Product Display</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSectionType('story_banner')}
                    className={`p-3 rounded-xl text-xs font-bold transition border flex flex-col items-center gap-1 ${
                      sectionType === 'story_banner'
                        ? 'bg-turmeric text-white border-turmeric shadow-sm'
                        : 'bg-sand text-bark border-sand-border hover:bg-turmeric-surface'
                    }`}
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Story Manifesto</span>
                  </button>
                </div>
              </div>

              {/* Color Theme Selector */}
              <div>
                <label className="block text-xs font-bold text-bark mb-1">Section Card & Accent Color Theme *</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {[
                    { id: 'sand', name: 'Default Sand', bg: 'bg-[#FAF7F2] text-bark border' },
                    { id: 'bark', name: 'Chocolate Brown', bg: 'bg-[#3D261A] text-[#F4EBE1]' },
                    { id: 'peacock', name: 'Teal Green', bg: 'bg-[#0F3B36] text-[#E6F4F1]' },
                    { id: 'turmeric', name: 'Gold Yellow', bg: 'bg-[#8C5E0D] text-[#FFF8EB]' },
                    { id: 'vermilion', name: 'Vermilion Red', bg: 'bg-[#5E1A1A] text-[#FDEAEA]' },
                    { id: 'paper', name: 'Paper White', bg: 'bg-white text-bark border' },
                  ].map((th) => (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => setColorTheme(th.id)}
                      className={`p-2 rounded-xl text-[10px] font-bold text-center transition ${th.bg} ${
                        colorTheme === th.id ? 'ring-2 ring-turmeric ring-offset-2 scale-105 shadow-md' : 'opacity-80'
                      }`}
                    >
                      {th.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Callouts Manager */}
              {sectionType === 'category_callout' && (
                <div className="space-y-3 bg-sand p-4 rounded-2xl border border-sand-border">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-bark">Select Categories for Category Callout Grid</label>
                    <button
                      type="button"
                      onClick={() => setShowCategoryModal(true)}
                      className="px-2.5 py-1 bg-turmeric text-white text-[11px] font-bold rounded-pill hover:bg-turmeric-dark transition flex items-center gap-1"
                    >
                      <FolderPlus className="w-3.5 h-3.5" /> + New Category
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto pr-1">
                    {categories.map((c) => {
                      const isSelected = selectedItemIds.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleItemSelection(c.id)}
                          className={`p-2.5 rounded-xl text-xs font-bold text-left transition flex items-center justify-between border ${
                            isSelected
                              ? 'bg-turmeric text-white border-turmeric shadow-xs'
                              : 'bg-paper text-bark border-sand-border hover:bg-sand-dark'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={c.image_url}
                              alt={c.name}
                              className="w-9 h-9 rounded-lg object-cover border border-sand-border shrink-0"
                            />
                            <div>
                              <p className="leading-none">{c.name}</p>
                              <span className="text-[10px] opacity-80 font-normal">/{c.slug}</span>
                            </div>
                          </div>
                          {isSelected && <Check className="w-4 h-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Product Display Picker with Live Search & Thumbnail Images */}
              {sectionType === 'product_display' && (
                <div className="space-y-3 bg-sand p-4 rounded-2xl border border-sand-border">
                  <label className="block text-xs font-bold text-bark">
                    Select Products to Display ({selectedItemIds.length} Selected)
                  </label>

                  {/* Live Search Input */}
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search products by title..."
                      value={productSearchQuery}
                      onChange={(e) => setProductSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-paper border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
                    />
                    <Search className="w-4 h-4 text-ink-light absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>

                  {/* Products Picker List with Thumbnails */}
                  <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto pr-1">
                    {filteredProducts.map((p) => {
                      const isSelected = selectedItemIds.includes(p.id);
                      const img = getImageUrl(p.images?.[0]);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => toggleItemSelection(p.id)}
                          className={`p-2 rounded-xl text-xs font-bold text-left transition flex items-center justify-between border ${
                            isSelected
                              ? 'bg-turmeric text-white border-turmeric shadow-xs'
                              : 'bg-paper text-bark border-sand-border hover:bg-sand-dark'
                          }`}
                        >
                          <div className="flex items-center gap-3 overflow-hidden">
                            <img
                              src={img}
                              alt={p.name}
                              className="w-9 h-9 rounded-lg object-cover border border-sand-border shrink-0"
                            />
                            <div className="truncate">
                              <p className="truncate leading-tight">{p.name}</p>
                              <span className="text-[10px] opacity-80 font-mono">₹{p.price}</span>
                            </div>
                          </div>
                          {isSelected && <Check className="w-4 h-4 shrink-0 ml-2" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Story Banner Configuration */}
              {sectionType === 'story_banner' && (
                <div className="space-y-3 bg-sand p-4 rounded-2xl border border-sand-border">
                  <label className="block text-xs font-bold text-bark">Story Manifesto Banner Configuration</label>

                  <ImageCropUpload
                    label="Story Banner Photo"
                    value={storyImage}
                    onChange={(url) => setStoryImage(url)}
                    aspect={1.2}
                    targetWidth={800}
                    targetHeight={600}
                  />

                  <div>
                    <label className="block text-[11px] font-bold text-bark mb-1">Artisan Badge Text</label>
                    <input
                      type="text"
                      value={storyBadge}
                      onChange={(e) => setStoryBadge(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-paper border border-sand-border rounded-xl font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-bark mb-1">Story Content Text</label>
                    <textarea
                      rows="3"
                      value={storyText}
                      onChange={(e) => setStoryText(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-paper border border-sand-border rounded-xl"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-bark mb-1">CTA Button Label</label>
                      <input
                        type="text"
                        value={storyCtaText}
                        onChange={(e) => setStoryCtaText(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-paper border border-sand-border rounded-xl font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-bark mb-1">CTA Button Link</label>
                      <input
                        type="text"
                        value={storyCtaLink}
                        onChange={(e) => setStoryCtaLink(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-paper border border-sand-border rounded-xl font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {message && (
                <p className="text-xs text-peacock font-bold bg-peacock-surface p-2.5 rounded-xl border border-peacock-light flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> {message}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedSection(null)}
                  className="px-4 py-2 text-xs font-bold text-ink-muted bg-sand rounded-pill"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md"
                >
                  {loading ? 'Saving...' : 'Save Section & Sequence'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Quick Category Creation Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 bg-bark/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-paper p-6 rounded-3xl border border-sand-border max-w-md w-full space-y-4 shadow-2xl animate-in zoom-in-95">
            <h3 className="font-display font-bold text-lg text-bark">Create New Category Callout</h3>
            <form onSubmit={handleQuickCreateCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-bark mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Nirmal Lacquerware"
                  className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-bark mb-1">Category Description</label>
                <input
                  type="text"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="e.g. Traditional wooden toys with natural dyes"
                  className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl"
                />
              </div>

              <ImageCropUpload
                label="Category Cover Photo"
                value={newCatImage}
                onChange={(url) => setNewCatImage(url)}
                aspect={1.5}
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-4 py-2 text-xs font-bold text-ink-muted bg-sand rounded-pill"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
