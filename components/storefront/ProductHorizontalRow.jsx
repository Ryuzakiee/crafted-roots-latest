'use client';

import { useRef } from 'react';
import ProductCard from '@/components/storefront/ProductCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function ProductHorizontalRow({ products = [], colorTheme = 'sand' }) {
  const scrollRef = useRef(null);

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -280, behavior: 'auto' });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 280, behavior: 'auto' });
    }
  };

  return (
    <div className="relative group/row font-body">
      {/* Scroll Left Button */}
      {products.length > 2 && (
        <button
          onClick={scrollLeft}
          className="hidden sm:flex absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-paper/90 text-bark border border-sand-border shadow-md items-center justify-center hover:bg-turmeric hover:text-white transition opacity-0 group-hover/row:opacity-100"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}

      {/* Single Row Horizontal Container: Exactly 5 cards on PC/Tablet, 3 cards on Mobile with smooth touch scroll */}
      <div
        ref={scrollRef}
        className="rail flex gap-2 sm:gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-3 pt-1 scroll-smooth touch-scroll"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="shrink-0 snap-start w-[calc((100%-2*0.5rem)/3)] sm:w-[calc((100%-4*0.75rem)/5)] min-w-[100px] sm:min-w-[170px]"
          >
            <ProductCard product={product} colorTheme={colorTheme} />
          </div>
        ))}
      </div>

      {/* Scroll Right Button */}
      {products.length > 2 && (
        <button
          onClick={scrollRight}
          className="hidden sm:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-paper/90 text-bark border border-sand-border shadow-md items-center justify-center hover:bg-turmeric hover:text-white transition opacity-0 group-hover/row:opacity-100"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
