'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { getImageUrl } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Package,
  SlidersHorizontal,
  Image as ImageIcon,
  Tag,
  MessageCircle,
  ShoppingBag,
  Star,
  Settings,
  LogOut,
  ExternalLink
} from 'lucide-react';
import { logoutAction } from '@/lib/actions/auth';

export default function AdminSidebar() {
  const pathname = usePathname();
  const [logoUrl, setLogoUrl] = useState('');

  useEffect(() => {
    async function loadLogo() {
      try {
        const supabase = createClient();
        const { data } = await supabase.from('site_settings').select('logo_url').eq('id', 1).maybeSingle();
        if (data?.logo_url) setLogoUrl(data.logo_url);
      } catch (e) {
        console.warn('Failed to load logo', e);
      }
    }
    loadLogo();
  }, []);

  const navItems = [
    { name: 'Dashboard Overview', href: '/admin', icon: LayoutDashboard },
    { name: 'Customers & Demand', href: '/admin/customers', icon: Users },
    { name: 'Home Page Sections', href: '/admin/sections', icon: SlidersHorizontal },
    { name: 'Products & Inventory', href: '/admin/products', icon: Package },
    { name: 'Hero Banners', href: '/admin/banners', icon: ImageIcon },
    { name: 'Coupons & Offers', href: '/admin/coupons', icon: Tag },
    { name: 'Timed Popups', href: '/admin/popups', icon: Star },
    { name: 'Customer Orders', href: '/admin/orders', icon: ShoppingBag },
    { name: 'Reviews & Ratings', href: '/admin/reviews', icon: MessageCircle },
    { name: 'Site Settings', href: '/admin/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-paper border-r border-sand-border min-h-screen p-4 flex flex-col justify-between shrink-0 font-body">
      <div className="space-y-6">
        {/* Brand Header with Rounded Square Logo */}
        <div className="flex items-center gap-3 px-3 py-2 border-b border-sand-border pb-4">
          <div className="w-10 h-10 rounded-2xl bg-sand border border-sand-border p-1 overflow-hidden shrink-0 flex items-center justify-center shadow-xs">
            {logoUrl ? (
              <img src={getImageUrl(logoUrl)} alt="Crafted Roots Logo" className="w-full h-full object-contain rounded-xl" />
            ) : (
              <span className="font-display font-black text-turmeric text-lg">CR</span>
            )}
          </div>
          <div>
            <h2 className="font-display font-black text-base text-bark leading-tight">Crafted Roots</h2>
            <span className="text-[10px] font-bold uppercase tracking-wider text-turmeric-dark block">
              Admin Workspace
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-turmeric text-white shadow-sm'
                    : 'text-ink-muted hover:text-bark hover:bg-sand'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-turmeric-dark'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer / Quick Actions */}
      <div className="space-y-2 pt-4 border-t border-sand-border">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-bark hover:bg-sand transition"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-4 h-4 text-turmeric" /> View Storefront
          </span>
          <span className="text-[10px] text-ink-light font-mono">Live ↗</span>
        </Link>

        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-vermilion hover:bg-vermilion-light transition"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}
