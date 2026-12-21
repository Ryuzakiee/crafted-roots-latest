'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import {quote,eligible} from '@/lib/pricing.mjs';
import {createClient} from '@/lib/supabase/client';
import { INITIAL_COUPONS } from '@/lib/seed-data';
import { getImageUrl } from '@/lib/utils';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem((process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1'?'preview_':'')+'crafted_roots_cart');
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
      const savedCoupon = localStorage.getItem((process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1'?'preview_':'')+'crafted_roots_coupon');
      if (savedCoupon) {
        setAppliedCoupon(JSON.parse(savedCoupon));
      }
    } catch (e) {
      console.error('Failed to load cart from storage', e);
    }
  }, []);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem((process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1'?'preview_':'')+'crafted_roots_cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to save cart to storage', e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      if (appliedCoupon) {
        localStorage.setItem((process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1'?'preview_':'')+'crafted_roots_coupon', JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem((process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1'?'preview_':'')+'crafted_roots_coupon');
      }
    } catch (e) {
      console.error('Failed to save coupon', e);
    }
  }, [appliedCoupon]);

  const toggleCart = () => {
    setIsCartOpen((prev) => !prev);
  };

  const addToCart = (product, selectedVariant = null, quantity = 1) => {
    setCart((prevCart) => {
      const variantKey = selectedVariant ? `${product.id}-${selectedVariant.label}` : product.id;
      const existingIndex = prevCart.findIndex((item) => item.cartKey === variantKey);

      const itemPrice = product.sale_price || product.price;
      const delta = selectedVariant ? (selectedVariant.price_delta || 0) : 0;
      const finalUnitPrice = Number(itemPrice) + Number(delta);

      const rawImg = product.images?.[0] || product.image || '';
      const resolvedImg = getImageUrl(rawImg);

      if (existingIndex > -1) {
        const updated = [...prevCart];
        updated[existingIndex] = {...updated[existingIndex],quantity:updated[existingIndex].quantity+quantity,image:resolvedImg};
        return updated;
      } else {
        const newItem = {
          cartKey: variantKey,
          productId: product.id,
          name: product.name,
          slug: product.slug,
          image: resolvedImg,
          unitPrice: finalUnitPrice,
          variantLabel: selectedVariant ? selectedVariant.label : null,
          quantity: quantity,
          origin: product.origin || product.artisan_region,
          stock: product.stock
        };
        return [...prevCart, newItem];
      }
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (cartKey, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.cartKey === cartKey) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (cartKey) => {
    setCart((prevCart) => prevCart.filter((item) => item.cartKey !== cartKey));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
    localStorage.removeItem((process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1'?'preview_':'')+'crafted_roots_cart');
    localStorage.removeItem((process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1'?'preview_':'')+'crafted_roots_coupon');
  };

  const applyCoupon = async (code) => {
    setCouponError('');
    if (!code || !code.trim()) {
      setCouponError('Please enter a coupon code.');
      return false;
    }
    const cleanCode = code.trim().toUpperCase();
    const found=process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1'
      ? INITIAL_COUPONS.find(c=>c.code===cleanCode)
      : (await createClient().from('coupons').select('*').eq('code',cleanCode).maybeSingle()).data;
    if(!eligible(found,subtotal)){
      setCouponError(found?.min_order_amount>subtotal?'Minimum order ₹'+found.min_order_amount:'Invalid or expired coupon.');
      return false;
    }
    setAppliedCoupon(found);
    return true;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError('');
  };

  // Computations
  const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);

  const {discountAmount,shippingFee,freeShippingThreshold,totalAmount}=quote(subtotal,appliedCoupon);
  useEffect(()=>{
    if(appliedCoupon&&!eligible(appliedCoupon,subtotal)){
      setAppliedCoupon(null);
      setCouponError('Coupon removed because this basket no longer qualifies.');
    }
  },[subtotal,appliedCoupon]);
  const itemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        isCartOpen,
        setIsCartOpen,
        toggleCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        couponError,
        subtotal,
        discountAmount,
        shippingFee,
        totalAmount,
        itemCount,
        totalItems: itemCount,
        freeShippingThreshold,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
