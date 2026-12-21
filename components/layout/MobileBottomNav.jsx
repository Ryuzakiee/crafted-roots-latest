'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Store, Heart, ShoppingBag, User } from 'lucide-react';
import { useCart } from '@/lib/context/CartContext';
import { useWishlist } from '@/lib/context/WishlistContext';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { totalItems, toggleCart } = useCart();
  const { wishlist } = useWishlist();

  // Don't show bottom nav in admin dashboard or checkout
  if (pathname.startsWith('/admin') || pathname === '/checkout') {
    return null;
  }

  const wishlistCount = Array.isArray(wishlist) ? wishlist.length : 0;

  const navItems = [
    { name: 'Home', href: '/', icon: Home, isAction: false },
    { name: 'Shop', href: '/shop', icon: Store, isAction: false },
    { name: 'Wishlist', href: '/wishlist', icon: Heart, badge: wishlistCount, isAction: false },
    { name: 'Cart', href: '#', icon: ShoppingBag, badge: totalItems, isAction: true, onClick: toggleCart },
    { name: 'Profile', href: '/account', icon: User, isAction: false },
  ];

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-paper/95 backdrop-blur-md border-t border-sand-border shadow-[0_-4px_20px_rgba(0,0,0,0.06)] px-2 py-1.5 safe-area-pb font-body"
      aria-label="Mobile Navigation"
    >
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = !item.isAction && pathname === item.href;

          if (item.isAction) {
            return (
              <button
                key={item.name}
                onClick={item.onClick}
                className="flex flex-col items-center justify-center py-1 px-3 text-bark hover:text-turmeric transition relative min-w-[56px] min-h-[44px]"
                aria-label="Open shopping cart"
              >
                <div className="relative">
                  <Icon className="w-5 h-5 text-turmeric-dark" />
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-vermilion text-white font-extrabold text-[9px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center border border-paper shadow-xs">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold mt-1 text-turmeric-dark">
                  {item.name}
                </span>
              </button>
            );
          }

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-3 transition relative min-w-[56px] min-h-[44px] ${
                isActive ? 'text-turmeric-dark font-extrabold' : 'text-ink-muted hover:text-bark'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'text-turmeric stroke-[2.5]' : ''}`} />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-vermilion text-white font-extrabold text-[9px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center border border-paper shadow-xs">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-1 font-semibold">
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
