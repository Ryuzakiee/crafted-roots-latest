'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES } from '@/lib/seed-data';
import { formatINR, getImageUrl } from '@/lib/utils';
import { deleteProductAction } from '@/lib/actions/admin';
import { createClient } from '@/lib/supabase/client';
import { Package, Plus, Edit, Trash2, Star, CheckCircle, Search } from 'lucide-react';

export default function AdminProductsPage() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        setProducts(data);
      }
    } catch (e) {
      console.warn('Failed to fetch products from DB', e);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.origin?.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this heritage product?')) {
      await deleteProductAction(id);
      setProducts(products.filter((p) => p.id !== id));
      fetchProducts();
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-turmeric-dark block">
            Catalog Management
          </span>
          <h1 className="font-display font-black text-2xl text-bark">Products & Inventory</h1>
        </div>
        <Link
          href="/admin/products/new"
          className="px-5 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Heritage Product
        </Link>
      </div>

      <div className="bg-paper p-6 rounded-3xl border border-sand-border shadow-artisanal space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="relative max-w-xs w-full">
            <input
              type="text"
              placeholder="Filter products by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
            />
            <Search className="w-4 h-4 text-ink-light absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
          <span className="text-xs font-semibold text-ink-muted">{filtered.length} products total</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-body">
            <thead>
              <tr className="border-b border-sand-border text-ink-muted font-bold uppercase text-[10px]">
                <th className="py-3 px-3">Product</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Price</th>
                <th className="py-3 px-3">Stock</th>
                <th className="py-3 px-3">Featured</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-border">
              {filtered.map((p) => {
                const cat = INITIAL_CATEGORIES.find((c) => c.id === p.category_id);
                return (
                  <tr key={p.id} className="hover:bg-sand/60 transition">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={getImageUrl(p.images?.[0])}
                          alt={p.name}
                          className="w-10 h-10 object-cover rounded-xl bg-sand border shrink-0"
                        />
                        <div>
                          <h4 className="font-bold text-bark truncate max-w-xs">{p.name}</h4>
                          <span className="text-[10px] text-ink-muted block">{p.origin}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-semibold text-bark">{cat?.name || 'Unassigned'}</td>
                    <td className="py-3 px-3 font-bold text-bark">
                      {formatINR(p.sale_price || p.price)}
                      {p.sale_price && <span className="text-[10px] text-ink-light line-through block">{formatINR(p.price)}</span>}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`font-bold ${p.stock < 25 ? 'text-vermilion' : 'text-peacock'}`}>
                        {p.stock} units
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {p.is_featured ? (
                        <span className="bg-turmeric-light text-turmeric-dark font-bold text-[10px] px-2 py-0.5 rounded-full">
                          Featured
                        </span>
                      ) : (
                        <span className="text-ink-light text-[10px]">Standard</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/products/new?id=${p.id}`}
                          className="p-1.5 rounded-lg bg-sand text-bark hover:text-turmeric hover:bg-turmeric-surface"
                          title="Edit Product"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 rounded-lg bg-sand text-ink-muted hover:text-vermilion hover:bg-vermilion-light"
                          title="Delete Product"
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
      </div>
    </div>
  );
}
