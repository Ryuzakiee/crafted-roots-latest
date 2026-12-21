'use client';

import { useWishlist } from '@/lib/context/WishlistContext';
import ProductCard from '@/components/storefront/ProductCard';
import { Heart, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

export default function WishlistPage() {
  const { wishlist } = useWishlist();

  return (
    <div className="py-12 bg-sand min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-paper p-8 rounded-3xl border border-sand-border shadow-artisanal flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="font-display font-black text-3xl text-bark flex items-center gap-2">
              <Heart className="w-7 h-7 text-vermilion fill-vermilion" /> Saved Wishlist
            </h1>
            <p className="text-xs text-ink-muted">Your curated favorites from master Indian artisans.</p>
          </div>
          <span className="bg-vermilion-light text-vermilion-deep text-xs font-bold px-3 py-1 rounded-pill">
            {wishlist.length} Items Saved
          </span>
        </div>

        {wishlist.length === 0 ? (
          <div className="bg-paper rounded-3xl p-16 text-center border border-sand-border space-y-4 max-w-md mx-auto">
            <div className="w-16 h-16 bg-sand text-vermilion rounded-full flex items-center justify-center mx-auto">
              <Heart className="w-8 h-8" />
            </div>
            <h3 className="font-display font-bold text-lg text-bark">Your Wishlist is Empty</h3>
            <p className="text-xs text-ink-muted">Explore our heritage collections and tap the heart icon to save products.</p>
            <Link
              href="/shop"
              className="inline-block px-6 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md"
            >
              Explore Heritage Crafts
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlist.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
