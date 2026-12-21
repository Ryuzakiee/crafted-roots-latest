'use client';

import Link from 'next/link';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { formatINR, getImageUrl } from '@/lib/utils';
import { useCart } from '@/lib/context/CartContext';
import { useWishlist } from '@/lib/context/WishlistContext';

export default function ProductCard({ product, colorTheme = 'sand' }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const isWishlisted = isInWishlist(product.id);
  const primaryImage = getImageUrl(product.images?.[0]);
  const hasVariants = product.variants && product.variants.length > 0;
  const defaultVariant = hasVariants ? product.variants[0]?.options?.[0] : null;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, defaultVariant, 1);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  // Full Card Color Theme Definitions
  const themeStyles = {
    sand: {
      card: 'bg-paper text-bark border border-sand-border shadow-artisanal hover:shadow-artisanal-lg',
      title: 'text-bark hover:text-turmeric',
      muted: 'text-ink-muted',
      price: 'text-bark font-bold',
      btn: 'bg-turmeric text-white hover:bg-turmeric-dark'
    },
    bark: {
      card: 'bg-[#3D261A] text-[#F4EBE1] border-2 border-[#5A3A28] shadow-xl hover:border-[#8C5E0D]',
      title: 'text-[#FFF8EB] hover:text-[#E2A738]',
      muted: 'text-[#D1C2B5]',
      price: 'text-[#E2A738] font-black',
      btn: 'bg-[#E2A738] text-[#3D261A] hover:bg-white font-extrabold'
    },
    peacock: {
      card: 'bg-[#0F3B36] text-[#E6F4F1] border-2 border-[#185851] shadow-xl hover:border-[#2AA697]',
      title: 'text-white hover:text-[#5CE6D4]',
      muted: 'text-[#A3D9D2]',
      price: 'text-[#5CE6D4] font-black',
      btn: 'bg-[#2AA697] text-white hover:bg-[#5CE6D4] hover:text-[#0F3B36] font-extrabold'
    },
    turmeric: {
      card: 'bg-[#8C5E0D] text-[#FFF8EB] border-2 border-[#B88019] shadow-xl hover:border-[#F4C463]',
      title: 'text-white hover:text-[#F4C463]',
      muted: 'text-[#F9E5BA]',
      price: 'text-[#F4C463] font-black',
      btn: 'bg-[#F4C463] text-[#5C3D08] hover:bg-white font-extrabold'
    },
    vermilion: {
      card: 'bg-[#5E1A1A] text-[#FDEAEA] border-2 border-[#8C2929] shadow-xl hover:border-[#E86B6B]',
      title: 'text-white hover:text-[#E86B6B]',
      muted: 'text-[#F5B8B8]',
      price: 'text-[#E86B6B] font-black',
      btn: 'bg-[#E86B6B] text-[#3D0F0F] hover:bg-white font-extrabold'
    },
    paper: {
      card: 'bg-paper text-bark border-2 border-sand-border shadow-sm hover:border-turmeric',
      title: 'text-bark hover:text-turmeric',
      muted: 'text-ink-muted',
      price: 'text-bark font-bold',
      btn: 'bg-turmeric text-white hover:bg-turmeric-dark'
    }
  };

  const theme = themeStyles[colorTheme] || themeStyles.sand;

  return (
    <div className={`craft-card group rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 transition-all duration-300 flex flex-col justify-between relative h-full ${theme.card}`}>
      {/* Top Image Container */}
      <div className="product-image relative aspect-square rounded-xl sm:rounded-2xl overflow-hidden bg-sand border border-sand-border mb-2 sm:mb-3">
        <Link href={`/product/${product.slug||product.id}`}>
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 flex flex-col gap-1 z-10">
          {product.badge && (
            <span className="bg-turmeric text-bark-deep text-[8px] sm:text-[10px] font-extrabold px-1.5 sm:px-2.5 py-0.5 rounded-full shadow-xs truncate max-w-[80px] sm:max-w-none">
              {product.badge}
            </span>
          )}
          {product.sale_price && (
            <span className="bg-vermilion text-white text-[8px] sm:text-[10px] font-extrabold px-1.5 sm:px-2.5 py-0.5 rounded-full shadow-xs">
              SALE
            </span>
          )}
        </div>

        {/* Wishlist Button with Min 44px Touch Target on Mobile */}
        <button
          onClick={handleWishlist}
          className={`absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 p-1.5 sm:p-2 rounded-full backdrop-blur-xs transition shadow-sm z-10 min-w-[32px] min-h-[32px] sm:min-w-[36px] sm:min-h-[36px] flex items-center justify-center ${
            isWishlisted
              ? 'bg-vermilion text-white'
              : 'bg-paper/90 text-bark hover:text-vermilion'
          }`}
          title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={isWishlisted}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isWishlisted ? 'fill-white' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="space-y-1 sm:space-y-1.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-[9px] sm:text-[11px] opacity-90 font-semibold mb-0.5 sm:mb-1">
            <span className="truncate max-w-[65px] sm:max-w-[110px]">{product.origin || "Heritage Craft"}</span>
          </div>

          <Link href={`/product/${product.slug||product.id}`}>
            <h3 className={`font-display font-bold text-xs sm:text-base transition-colors line-clamp-2 leading-snug ${theme.title}`}>
              {product.name}
            </h3>
          </Link>

          <p className={`text-[10px] sm:text-xs line-clamp-1 sm:line-clamp-2 mt-0.5 sm:mt-1 leading-relaxed hidden xs:block ${theme.muted}`}>
            {product.description}
          </p>
        </div>

        {/* Price & Add to Cart */}
        <div className="pt-2 sm:pt-3 border-t border-white/10 flex items-center justify-between mt-1 sm:mt-2 gap-1">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1">
              <span className={`text-xs sm:text-base truncate ${theme.price}`}>
                {formatINR(product.sale_price || product.price)}
              </span>
              {product.sale_price && (
                <span className="text-[9px] sm:text-xs opacity-60 line-through hidden sm:inline">
                  {formatINR(product.price)}
                </span>
              )}
            </div>
            {hasVariants && (
              <span className="text-[8px] sm:text-[10px] opacity-80 font-medium block truncate">
                {product.variants[0]?.options?.length || 2} options
              </span>
            )}
          </div>

          <button
            disabled={product.stock===0}
            onClick={handleQuickAdd}
            className={`p-1.5 sm:px-3 sm:py-1.5 font-bold text-[10px] sm:text-xs rounded-xl sm:rounded-pill transition shadow-xs flex items-center justify-center gap-1 shrink-0 ${theme.btn}`}
            title="Quick add to cart"
            aria-label={product.stock===0?"Sold out":"Add to cart"}
          >
            <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span className="hidden sm:inline">{product.stock===0?"Sold out":"Add"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
