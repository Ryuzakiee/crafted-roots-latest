'use client';

import ShippingJourney from './ShippingJourney';
import { useCart } from '@/lib/context/CartContext';
import { ShoppingBag, X, Plus, Minus, Trash2, Tag, ArrowRight, Truck } from 'lucide-react';
import Link from 'next/link';
import { formatINR, getImageUrl } from '@/lib/utils';
import { useState,useRef,useEffect } from 'react';

export default function CartDrawer() {
  const {
    cart, itemCount,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    couponError,
    discountAmount,
    shippingFee,
    totalAmount,
    freeShippingThreshold,
  } = useCart();

  const [couponCode, setCouponCode] = useState('');

  const drawer=useRef(null);
  useEffect(()=>{
    if(!isCartOpen)return;
    const dialog=drawer.current;
    const old=document.documentElement.style.overflow;
    document.documentElement.style.overflow='hidden';
    dialog.showModal();
    return ()=>{dialog.close();document.documentElement.style.overflow=old};
  },[isCartOpen]);
  if (!isCartOpen) return null;

  const freeShippingProgress = Math.min(100, (subtotal / freeShippingThreshold) * 100);
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (await applyCoupon(couponCode)) {
      setCouponCode('');
    }
  };

  return (
    <dialog ref={drawer} aria-label="Shopping basket" onCancel={()=>setIsCartOpen(false)} className="basket fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div className="absolute inset-0" onClick={() => setIsCartOpen(false)} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-sand-dark shadow-2xl flex flex-col border-l border-sand-border">
          {/* Header */}
          <div className="p-5 bg-paper flex items-center justify-between border-b border-sand-border">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-turmeric" />
              <h2 className="font-display font-bold text-lg text-bark">Your Craft Basket</h2>
              <span className="bg-turmeric-light text-turmeric-dark text-xs font-semibold px-2 py-0.5 rounded-full">
                {itemCount} {itemCount===1?'item':'items'}
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              aria-label="Close basket" className="p-2 rounded-full hover:bg-sand text-ink-muted hover:text-ink transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Meter */}
          <div className="bg-turmeric-surface px-5 py-3 border-b border-turmeric-light/60">
            <div className="flex items-center justify-between text-xs text-bark font-semibold mb-1">
              <span className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-turmeric" />
                {remainingForFreeShipping > 0
                  ? `Add ${formatINR(remainingForFreeShipping)} for FREE Shipping`
                  : 'Free shipping unlocked'}
              </span>
              <span>{Math.round(freeShippingProgress)}%</span>
            </div>
            <ShippingJourney progress={freeShippingProgress}/>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 bg-sand rounded-full flex items-center justify-center mx-auto text-turmeric">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-display font-semibold text-bark text-base">Your basket is empty</h3>
                <p className="text-xs text-ink-muted max-w-xs mx-auto">
                  Explore our authentic hand-carved Kondapalli toys, lacquered Etikoppaka creations, and Mysore agarbatti.
                </p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="inline-block px-6 py-2.5 bg-turmeric text-white font-semibold text-sm rounded-pill hover:bg-turmeric-dark transition shadow-md"
                >
                  Browse Heritage Collection
                </button>
              </div>
            ) : (
              cart.map((item) => {
                const imgUrl = getImageUrl(item.image);
                return (
                  <div
                    key={item.cartKey}
                    className="basket-item bg-paper p-3.5 rounded-2xl border border-sand-border shadow-xs flex gap-3.5 items-center"
                  >
                    <img
                      src={imgUrl}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-xl bg-sand shrink-0 border border-sand-border"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-display font-bold text-sm text-bark truncate">
                        {item.name}
                      </h4>
                      {item.variantLabel && (
                        <p className="text-xs text-turmeric-dark font-medium">
                          Option: {item.variantLabel}
                        </p>
                      )}
                      <p className="text-xs text-ink-light truncate mt-0.5">{item.origin}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="font-bold text-bark text-sm">
                          {formatINR(item.unitPrice)}
                        </span>

                        {/* Quantity buttons */}
                        <div className="flex items-center gap-2 bg-sand rounded-pill px-2 py-1 border border-sand-border">
                          <button
                            aria-label="Decrease quantity" onClick={() => updateQuantity(item.cartKey, -1)}
                            className="p-1 hover:text-turmeric"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-semibold text-bark w-4 text-center">
                            {item.quantity}
                          </span>
                          <button
                            aria-label="Increase quantity" onClick={() => updateQuantity(item.cartKey, 1)}
                            className="p-1 hover:text-turmeric"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.cartKey)}
                      className="text-ink-light hover:text-vermilion p-1.5 transition"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Summary */}
          {cart.length > 0 && (
            <div className="p-5 bg-paper border-t border-sand-border space-y-3">
              {/* Coupon input */}
              <div>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-turmeric-surface p-2.5 rounded-xl border border-turmeric-light">
                    <div className="flex items-center gap-2 text-xs text-turmeric-dark font-semibold">
                      <Tag className="w-4 h-4 text-turmeric" />
                      <span>Applied: {appliedCoupon.code}</span>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-xs text-vermilion hover:underline font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      aria-label="Coupon code" placeholder="Coupon code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="min-w-0 flex-1 px-3 py-2 text-xs bg-sand border border-sand-border rounded-xl focus:outline-none focus:border-turmeric uppercase"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-bark text-white text-xs font-semibold rounded-xl hover:bg-bark-light transition"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponError && <p className="text-xs text-vermilion mt-1">{couponError}</p>}
              </div>

              {/* Bill Details */}
              <div className="space-y-1.5 text-xs text-ink-muted pt-2 border-t border-sand-border">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-bark">{formatINR(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-peacock font-semibold">
                    <span>Discount Coupon</span>
                    <span>- {formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Estimated Shipping</span>
                  <span className="font-semibold text-bark">
                    {shippingFee === 0 ? <span className="text-peacock">FREE</span> : formatINR(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-bark pt-2 border-t border-sand-border">
                  <span>Total Amount</span>
                  <span className="text-base text-turmeric-dark">{formatINR(totalAmount)}</span>
                </div>
              </div>

              {/* Checkout CTA */}
              <Link
                href="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="w-full py-3.5 bg-turmeric text-white font-bold text-sm rounded-pill flex items-center justify-center gap-2 hover:bg-turmeric-dark transition shadow-lg shadow-turmeric/20"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
