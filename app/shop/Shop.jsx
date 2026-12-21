'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/storefront/ProductCard';
import { Filter, SlidersHorizontal, Search, Sparkles } from 'lucide-react';

function ShopContent({products,categories}) {
  const searchParams = useSearchParams();

  const categoryFilterParam = searchParams.get('category') || 'all';
  const queryParam = searchParams.get('q') || '';

  const [selectedCategory, setSelectedCategory] = useState(categoryFilterParam);
  const [searchQuery, setSearchQuery] = useState(queryParam);
  const [sortBy, setSortBy] = useState('featured');
  const ceiling = Math.ceil(products.reduce((v,p)=>Math.max(v,p.sale_price||p.price),5000)/100)*100;
  const [limit,setMaxPrice]=useState(null);
  const maxPrice=limit??ceiling;
  useEffect(()=>{setSelectedCategory(categoryFilterParam);setSearchQuery(queryParam);setMaxPrice(null)},[categoryFilterParam,queryParam]);

  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      // Category check
      if (selectedCategory !== 'all') {
        const cat = categories.find((c) => c.slug === selectedCategory);
        if (!cat || prod.category_id !== cat.id) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = prod.name.toLowerCase().includes(q);
        const matchesDesc = prod.description?.toLowerCase().includes(q);
        const matchesOrigin = prod.origin?.toLowerCase().includes(q);
        const matchesMaterial = prod.material?.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesOrigin && !matchesMaterial) return false;
      }

      // Price Filter
      const price = prod.sale_price || prod.price;
      if (price > maxPrice) return false;

      return true;
    }).sort((a, b) => {
      const priceA = a.sale_price || a.price;
      const priceB = b.sale_price || b.price;
      if (sortBy === 'price-low') return priceA - priceB;
      if (sortBy === 'price-high') return priceB - priceA;
      return 0;
    });
  }, [products, categories, selectedCategory, searchQuery, sortBy, maxPrice]);

  return (
    <div className="catalog grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Sidebar Filters */}
      <div className="space-y-6 filters">
        <div className="bg-paper p-5 rounded-3xl border border-sand-border shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-sand-border">
            <h3 className="font-display font-bold text-base text-bark flex items-center gap-2">
              <Filter className="w-4 h-4 text-turmeric" /> Filter Crafts
            </h3>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setMaxPrice(null);
              }}
              className="text-xs text-turmeric-dark font-semibold hover:underline"
            >
              Reset
            </button>
          </div>

          {/* Search */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-bark">
              Search Keywords
            </label>
            <div className="relative">
              <input
                aria-label="Search products" type="text"
                placeholder="Search toys, incense..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric"
              />
              <Search className="w-4 h-4 text-ink-light absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Craft Line Categories */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-bark">
              Craft Line
            </label>
            <div className="space-y-1">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  selectedCategory === 'all'
                    ? 'bg-turmeric text-white shadow-xs'
                    : 'text-bark hover:bg-sand'
                }`}
              >
                All Crafts ({products.length})
              </button>
              {categories.map((cat) => {
                const count = products.filter((p) => p.category_id === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-between ${
                      selectedCategory === cat.slug
                        ? 'bg-turmeric text-white shadow-xs'
                        : 'text-bark hover:bg-sand'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="opacity-75 text-[10px]">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price Band Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-bark">
              <span>Max Price</span>
              <span className="text-turmeric-dark">₹{maxPrice}</span>
            </div>
            <input
              type="range"
              min="400"
              max={ceiling} aria-label="Maximum price"
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-turmeric cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Product Grid & Sort Controls */}
      <div className="lg:col-span-3 space-y-6">
        {/* Sort Bar */}
        <div className="bg-paper p-4 rounded-2xl border border-sand-border shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs font-semibold text-ink-muted">
            Showing <strong className="text-bark">{filteredProducts.length}</strong> authentic products
          </span>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-turmeric" />
            <span className="text-xs font-bold text-bark">Sort by:</span>
            <select aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
            >
              <option value="featured">Featured / Popular</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-paper rounded-3xl p-12 text-center border border-sand-border space-y-3">
            <h3 className="font-display font-bold text-lg text-bark">No products match your filter</h3>
            <p className="text-xs text-ink-muted">Try resetting your search filters or price threshold.</p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setMaxPrice(null);
              }}
              className="px-5 py-2 bg-turmeric text-white font-bold text-xs rounded-pill"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="catalog-grid grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6" key={sortBy+selectedCategory}>
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShopPage(props) {
  return (
    <div className="py-8 bg-sand min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="catalog-head bg-paper p-6 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal mb-8">
          <div className="max-w-3xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-turmeric-dark flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Crafted Roots
            </span>
            <h1 className="font-display font-black text-3xl sm:text-4xl text-bark">
              The collection
            </h1>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed font-body">
              Browse authentic Kondapalli softwood toys, Etikoppaka lacquerware, and hand-rolled Mysore sandalwood incense directly from master artisan families.
            </p>
          </div>
        </div>

        <Suspense fallback={<div className="text-center py-12 text-xs text-ink-muted font-bold">Loading Crafts Catalog...</div>}>
          <ShopContent {...props} />
        </Suspense>
      </div>
    </div>
  );
}