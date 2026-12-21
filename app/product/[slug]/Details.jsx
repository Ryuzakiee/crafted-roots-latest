'use client';

import { useState } from 'react';
import ProductGallery from '@/components/storefront/ProductGallery';
import VariantSelector from '@/components/storefront/VariantSelector';
import ProductHorizontalRow from '@/components/storefront/ProductHorizontalRow';
import { useCart } from '@/lib/context/CartContext';
import { useWishlist } from '@/lib/context/WishlistContext';
import { formatINR } from '@/lib/utils';
import { submitReviewAction } from '@/lib/actions/reviews';
import {
  ShoppingBag,
  Heart,
  Star,
  Award,
  Truck,
  ShieldCheck,
  CheckCircle,
  MessageSquare,
  Sparkles,
  MapPin,
  Trees,
  Tag
} from 'lucide-react';

export default function ProductDetailPage({product,allProducts,reviews}) {
  const [selectedVariant, setSelectedVariant] = useState(product.variants?.[0]?.options?.[0]||null);
  const [quantity,setQuantity]=useState(1);

  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  // Review Form State
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasVariants = product.variants && product.variants.length > 0;
  const priceDelta = selectedVariant?.price_delta || 0;
  const basePrice = product.sale_price || product.price;
  const finalUnitPrice = Number(basePrice) + Number(priceDelta);

  const isWishlisted = isInWishlist(product.id);
  const approvedReviews = reviews.filter((r) => r.product_id === product.id && (r.is_approved ?? true));

  const rating=approvedReviews.length?(approvedReviews.reduce((n,r)=>n+Number(r.rating),0)/approvedReviews.length).toFixed(1):'New';
  const handleAddToCart = () => {
    addToCart(product, selectedVariant, quantity);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if(process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1'){setReviewMsg('Preview only. No review was sent.');return}
    setIsSubmitting(true);
    setReviewMsg('');

    const formData = new FormData();
    formData.append('product_id', product.id);
    formData.append('user_name', reviewName);
    formData.append('rating', reviewRating.toString());
    formData.append('comment', reviewComment);

    const res = await submitReviewAction(formData);
    setIsSubmitting(false);

    if (res.error) {
      setReviewMsg(`Error: ${res.error}`);
    } else {
      setReviewMsg(res.message);
      setReviewName('');
      setReviewComment('');
    }
  };

  // SMART TAG-BASED RECOMMENDATION ENGINE
  const currentTags = Array.isArray(product.tags) ? product.tags : [];
  let recommendedProducts = [];

  if (currentTags.length > 0) {
    const scored = allProducts
      .filter((p) => p.id !== product.id)
      .map((p) => {
        const pTags = Array.isArray(p.tags) ? p.tags : [];
        const overlapCount = pTags.filter((t) => currentTags.includes(t)).length;
        return { product: p, score: overlapCount };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.product);

    recommendedProducts = scored;
  }

  if (recommendedProducts.length < 3) {
    const categoryMatches = allProducts.filter(
      (p) => p.id !== product.id && p.category_id === product.category_id && !recommendedProducts.some((r) => r.id === p.id)
    );
    recommendedProducts = [...recommendedProducts, ...categoryMatches];
  }

  return (
    <div className="py-6 sm:py-10 bg-sand min-h-screen font-body pb-24 lg:pb-10">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
        {/* Top Product Hero */}
        <div className="bg-paper p-4 sm:p-8 lg:p-10 rounded-3xl border border-sand-border shadow-artisanal grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10">
          {/* Gallery Left */}
          <div className="lg:col-span-6">
            <ProductGallery key={product.id} images={product.images} name={product.name} />
          </div>

          {/* Product Details Right */}
          <div className="lg:col-span-6 space-y-4 sm:space-y-6 flex flex-col justify-between">
            <div className="space-y-3 sm:space-y-4">
              {/* Badges */}
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                <span className="bg-turmeric text-bark-deep text-[11px] sm:text-xs font-bold px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-pill flex items-center gap-1 shadow-xs">
                  <Award className="w-3.5 h-3.5" /> {product.badge || "GI Tagged Heritage"}
                </span>
                <span className="bg-peacock-surface text-peacock-dark text-[11px] sm:text-xs font-bold px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-pill flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {product.artisan_region || product.origin || "India"}
                </span>
              </div>

              <h1 className="font-display font-black text-xl sm:text-3xl lg:text-4xl text-bark leading-tight">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs font-semibold text-ink-muted pb-3 border-b border-sand-border">
                <div className="flex items-center gap-1 text-turmeric-dark font-bold">
                  <Star className="w-4 h-4 fill-turmeric text-turmeric" />
                  <span>{rating}</span>
                </div>
                <span>•</span>
                <span>{approvedReviews.length} Reviews</span>
                <span>•</span>
                <span className="text-peacock font-bold">{product.stock===0?'Sold out':product.stock?'In stock ('+product.stock+')':'Available'}</span>
              </div>

              {/* Price Display */}
              <div className="flex items-baseline gap-2.5 sm:gap-3">
                <span key={selectedVariant?.label} className="pop-price font-display font-black text-2xl sm:text-3xl text-bark">
                  {formatINR(finalUnitPrice)}
                </span>
                {product.sale_price && (
                  <span className="text-xs sm:text-sm text-ink-light line-through font-semibold">
                    {formatINR(Number(product.price) + priceDelta)}
                  </span>
                )}
                <span className="text-[10px] sm:text-xs text-peacock font-bold bg-peacock-surface px-2 py-0.5 rounded-full">
                  Tax Included
                </span>
              </div>

              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed font-body">
                {product.description}
              </p>

              {/* Product Tags Display */}
              {currentTags.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {currentTags.map((t, idx) => (
                    <span
                      key={idx}
                      className="text-[9px] sm:text-[10px] font-bold bg-sand text-bark px-2 py-0.5 rounded-full border border-sand-border"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              )}

              {/* Material & Origin Badges */}
              <div className="grid grid-cols-2 gap-2 sm:gap-3 bg-sand p-3 sm:p-3.5 rounded-2xl border border-sand-border text-xs">
                <div>
                  <span className="text-ink-light block font-semibold text-[10px] sm:text-xs">Material:</span>
                  <span className="font-bold text-bark flex items-center gap-1 mt-0.5 text-xs truncate">
                    <Trees className="w-3.5 h-3.5 text-turmeric shrink-0" /> {product.material || "Wood & Dyes"}
                  </span>
                </div>
                <div>
                  <span className="text-ink-light block font-semibold text-[10px] sm:text-xs">Artisan Location:</span>
                  <span className="font-bold text-bark flex items-center gap-1 mt-0.5 text-xs truncate">
                    <MapPin className="w-3.5 h-3.5 text-peacock shrink-0" /> {product.artisan_region || product.origin || "Andhra Pradesh"}
                  </span>
                </div>
              </div>

              {/* Variant Options */}
              {hasVariants && (
                <VariantSelector
                  variants={product.variants}
                  selectedVariant={selectedVariant}
                  onSelect={(opt) => setSelectedVariant(opt)}
                />
              )}

              {/* Desktop Quantity & Actions */}
              <div className="pt-2 sm:pt-4 space-y-4">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="flex items-center border border-sand-border rounded-pill bg-sand px-2.5 sm:px-3 py-1 sm:py-1.5">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-2 font-bold text-bark hover:text-turmeric min-w-[28px] min-h-[28px] flex items-center justify-center"
                    >
                      -
                    </button>
                    <span className="px-3 font-bold text-bark text-xs sm:text-sm">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock??Infinity,quantity + 1))}
                      className="px-2 font-bold text-bark hover:text-turmeric min-w-[28px] min-h-[28px] flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>

                  <button
                    disabled={product.stock===0} onClick={handleAddToCart}
                    className="flex-1 py-3 sm:py-3.5 bg-turmeric text-white font-bold text-xs sm:text-sm rounded-pill hover:bg-turmeric-dark transition shadow-lg flex items-center justify-center gap-2 min-h-[44px]"
                  >
                    <ShoppingBag className="w-4 h-4" /> {product.stock===0?'Sold out':'Add to Basket'}
                  </button>

                  <button
                    onClick={() => toggleWishlist(product)}
                    className={`p-3 sm:p-3.5 rounded-full border transition min-w-[44px] min-h-[44px] flex items-center justify-center ${
                      isWishlisted
                        ? 'bg-vermilion text-white border-vermilion'
                        : 'bg-paper text-ink-muted border-sand-border hover:bg-sand'
                    }`}
                    title="Wishlist"
                    aria-label="Wishlist"
                  >
                    <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${isWishlisted ? 'fill-white' : ''}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-2 text-center pt-3 sm:pt-4 border-t border-sand-border text-[10px] sm:text-[11px] font-semibold text-ink-muted">
              <div className="flex flex-col items-center gap-1">
                <Award className="w-4 h-4 text-turmeric" />
                <span>GI Certified</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Truck className="w-4 h-4 text-peacock" />
                <span>Free Ship ₹1,499+</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-vermilion" />
                <span>Fair Wages</span>
              </div>
            </div>
          </div>
        </div>

        {/* Craft Story Block */}
        {product.craft_story && (
          <div className="bg-turmeric-surface p-6 sm:p-8 rounded-3xl border-2 border-turmeric-light/80 space-y-2.5 sm:space-y-3">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-turmeric-dark flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> Artisan Craftsmanship & Technique
            </span>
            <h3 className="font-display font-bold text-lg sm:text-xl text-bark">
              How This Piece is Hand-Carved
            </h3>
            <p className="text-xs sm:text-sm text-bark-light leading-relaxed font-body">
              {product.craft_story}
            </p>
          </div>
        )}

        {/* Reviews Section */}
        <div className="bg-paper p-5 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal space-y-6 sm:space-y-8">
          <div className="flex items-center justify-between border-b border-sand-border pb-3 sm:pb-4">
            <div>
              <h3 className="font-display font-bold text-lg sm:text-2xl text-bark flex items-center gap-2">
                <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6 text-turmeric" /> Verified Reviews
              </h3>
              <p className="text-[11px] sm:text-xs text-ink-muted">Feedback from heritage craft lovers</p>
            </div>
            <div className="flex items-center gap-1 text-turmeric font-bold text-sm sm:text-lg">
              <Star className="w-4 h-4 sm:w-5 sm:h-5 fill-turmeric" /> {rating} ({approvedReviews.length})
            </div>
          </div>

          {/* Reviews List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {approvedReviews.length === 0 ? (
              <p className="text-xs text-ink-muted col-span-2">No reviews yet for this product. Be the first to share your thoughts!</p>
            ) : (
              approvedReviews.map((rev) => (
                <div key={rev.id} className="bg-sand p-3.5 sm:p-4 rounded-2xl border border-sand-border space-y-1.5 sm:space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-bark text-xs sm:text-sm">{rev.user_name}</span>
                    <div className="flex items-center gap-0.5 text-turmeric">
                      {[...Array(rev.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-turmeric" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed font-body">{rev.comment}</p>
                  <span className="text-[9px] sm:text-[10px] text-ink-light block">Verified Heritage Buyer</span>
                </div>
              ))
            )}
          </div>

          {/* Add Review Form */}
          <div className="pt-4 sm:pt-6 border-t border-sand-border max-w-xl">
            <h4 className="font-display font-bold text-base sm:text-lg text-bark mb-3">Write a Customer Review</h4>
            <form onSubmit={handleReviewSubmit} className="space-y-3 sm:space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-bold text-bark mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Radhika Sharma"
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-bark mb-1">Rating</label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric font-semibold"
                  >
                    <option value="5">⭐⭐⭐⭐⭐ (5 - Excellent)</option>
                    <option value="4">⭐⭐⭐⭐ (4 - Very Good)</option>
                    <option value="3">⭐⭐⭐ (3 - Good)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-bark mb-1">Your Review Comment</label>
                <textarea
                  required
                  rows="3"
                  placeholder="Share your experience with the craftsmanship..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 sm:px-6 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md disabled:opacity-50 min-h-[40px]"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Review for Moderation'}
              </button>

              {reviewMsg && (
                <p className="text-xs font-semibold text-peacock bg-peacock-surface p-2.5 rounded-xl border border-peacock-light">
                  {reviewMsg}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* SMART RECOMMENDATIONS */}
        {recommendedProducts.length > 0 && (
          <div className="space-y-4 sm:space-y-6 bg-paper p-5 sm:p-8 rounded-3xl border border-sand-border shadow-artisanal">
            <div className="flex items-center justify-between border-b border-sand-border pb-3 sm:pb-4">
              <div>
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-turmeric-dark flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" /> Handcrafted Recommendations
                </span>
                <h3 className="font-display font-black text-lg sm:text-2xl text-bark mt-0.5">
                  You May Also Love
                </h3>
              </div>
            </div>

            <ProductHorizontalRow products={recommendedProducts} />
          </div>
        )}
      </div>

      {/* Sticky Bottom Buy Bar on Mobile Viewports */}
      <div className="buybar lg:hidden fixed bottom-12 left-0 right-0 z-20 bg-paper/95 backdrop-blur-md border-t border-sand-border px-4 py-2.5 shadow-2xl flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] text-ink-muted block leading-none font-semibold">Total Price</span>
          <span className="font-display font-black text-lg text-turmeric-dark">
            {formatINR(finalUnitPrice*quantity)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleWishlist(product)}
            className={`p-2.5 rounded-full border transition min-w-[40px] min-h-[40px] flex items-center justify-center ${
              isWishlisted
                ? 'bg-vermilion text-white border-vermilion'
                : 'bg-sand text-ink-muted border-sand-border'
            }`}
            aria-label="Wishlist"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
          </button>

          <button
            disabled={product.stock===0} onClick={handleAddToCart}
            className="px-5 py-2.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-md flex items-center gap-1.5 min-h-[40px]"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> {product.stock===0?'Sold out':'Add to Basket'}
          </button>
        </div>
      </div>
    </div>
  );
}