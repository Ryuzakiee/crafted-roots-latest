'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, ShieldCheck, Truck, Award, Phone } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getImageUrl } from '@/lib/utils';

export default function Footer() {
  const [siteSettings, setSiteSettings] = useState(null);

  useEffect(() => {
    if(process.env.NEXT_PUBLIC_CRAFT_PREVIEW==='1')return;
    async function loadSettings() {
      try {
        const supabase = createClient();
        const { data } = await supabase.from('site_settings').select('store_name,logo_url,tagline,address,contact_email,contact_phone,whatsapp_number').eq('id', 1).maybeSingle();
        if (data) setSiteSettings(data);
      } catch (e) {
        console.warn('Failed to load footer settings', e);
      }
    }
    loadSettings();
  }, []);

  return (
    <footer className="bg-bark text-sand font-body relative overflow-hidden pb-12 sm:pb-0">
      {/* Trust & Artisan Promise Badges */}
      <div className="bg-bark-deep/60 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-left">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-turmeric/20 text-turmeric flex items-center justify-center shrink-0">
                <Award className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h4 className="font-display font-bold text-[11px] sm:text-xs text-paper">GI-Certified Heritage</h4>
                <p className="text-[10px] sm:text-[11px] text-ink-light">100% Authentic Craft</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-peacock/20 text-peacock flex items-center justify-center shrink-0">
                <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h4 className="font-display font-bold text-[11px] sm:text-xs text-paper">Direct Artisan Support</h4>
                <p className="text-[10px] sm:text-[11px] text-ink-light">Fair Living Wages</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-turmeric/20 text-turmeric flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h4 className="font-display font-bold text-[11px] sm:text-xs text-paper">Insured Safe Transit</h4>
                <p className="text-[10px] sm:text-[11px] text-ink-light">Free over ₹1,499</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-peacock/20 text-peacock flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h4 className="font-display font-bold text-[11px] sm:text-xs text-paper">Non-Toxic & Natural</h4>
                <p className="text-[10px] sm:text-[11px] text-ink-light">Beeswax & Plant Dyes</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-8">
          {/* Brand Bio */}
          <div className="sm:col-span-2 space-y-3 sm:space-y-4">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-paper border border-sand-border p-1 overflow-hidden shrink-0 flex items-center justify-center shadow-xs">
                {siteSettings?.logo_url ? (
                  <img
                    src={getImageUrl(siteSettings.logo_url)}
                    alt={siteSettings.store_name || "Crafted Roots"}
                    className="w-full h-full object-contain rounded-xl"
                  />
                ) : (
                  <span className="font-display font-black text-turmeric text-base sm:text-lg">CR</span>
                )}
              </div>
              <div>
                <h3 className="font-display font-black text-lg sm:text-xl text-paper leading-tight">
                  {siteSettings?.store_name || 'Crafted Roots'}
                </h3>
                <p className="text-[9px] sm:text-[10px] font-bold tracking-wider uppercase text-turmeric">
                  {siteSettings?.tagline || 'Authentic Indian Heritage Handicrafts'}
                </p>
              </div>
            </div>

            <p className="text-xs text-ink-light leading-relaxed max-w-sm">
              Connecting rural artisan collectives in Kondapalli, Etikoppaka, and Mysore directly with craft lovers worldwide. Preserving ancient GI-tagged handcraft traditions.
            </p>

            <div className="pt-1 text-xs text-ink-light space-y-1">
              <p>📍 {siteSettings?.address || 'Crafted Roots Artisan Co-op, Vijayawada, AP 520001'}</p>
              <p>✉️ {siteSettings?.contact_email || 'artisans@craftedroots.in'}</p>
              <p>📞 {siteSettings?.contact_phone || '+91 98765 43210'}</p>
            </div>
          </div>

          {/* Heritage Craft Collections */}
          <div className="space-y-2.5">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-turmeric">
              GI Craft Lines
            </h4>
            <ul className="space-y-2 text-xs text-ink-light">
              <li>
                <Link href="/shop?category=kondapalli-toys" className="hover:text-turmeric transition block py-0.5">
                  Kondapalli Wooden Toys
                </Link>
              </li>
              <li>
                <Link href="/shop?category=etikoppaka-toys" className="hover:text-turmeric transition block py-0.5">
                  Etikoppaka Lacquer Toys
                </Link>
              </li>
              <li>
                <Link href="/shop?category=mysore-agarbatti" className="hover:text-turmeric transition block py-0.5">
                  Mysore Sandalwood Agarbatti
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-turmeric transition block py-0.5">
                  View Full Catalog
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="space-y-2.5">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-turmeric">
              Customer Sanctuary
            </h4>
            <ul className="space-y-2 text-xs text-ink-light">
              <li>
                <Link href="/account" className="hover:text-turmeric transition block py-0.5">
                  My Profile & Orders
                </Link>
              </li>
              <li>
                <Link href="/order-lookup" className="hover:text-turmeric transition block py-0.5">
                  Guest Order Lookup & Track
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-turmeric transition block py-0.5">
                  Artisan Manifesto & Story
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-turmeric transition block py-0.5">
                  Contact Artisan Care
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct WhatsApp Contact */}
          <div className="space-y-2.5">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-turmeric">
              Artisan Support
            </h4>
            <p className="text-xs text-ink-light leading-relaxed">
              Have a bulk order or custom handicraft request? Chat directly with our artisan coordinator.
            </p>
            <a
              href={`https://wa.me/${siteSettings?.whatsapp_number || '919876543210'}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-peacock text-white text-xs font-bold rounded-pill hover:bg-peacock-dark transition shadow-md min-h-[40px]"
            >
              <span>WhatsApp Care</span> ↗
            </a>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-8 sm:mt-12 pt-4 sm:pt-6 border-t border-sand-border/20 text-center sm:flex sm:items-center sm:justify-between text-[10px] sm:text-[11px] text-ink-light">
          <p>© {new Date().getFullYear()} Crafted Roots Co-op. All rights reserved.</p>
          <p className="mt-1 sm:mt-0">Made with ❤️ for Indian Artisan Families</p>
        </div>
      </div>
    </footer>
  );
}
