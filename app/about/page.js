import LacquerStripe from '@/components/storefront/LacquerStripe';
import { Award, ShieldCheck, Heart, Sparkles, Trees } from 'lucide-react';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="py-12 bg-sand min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="bg-paper p-8 sm:p-12 rounded-3xl border border-sand-border shadow-artisanal text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-turmeric-dark flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4" /> Our Heritage Manifesto
          </span>
          <h1 className="font-display font-black text-3xl sm:text-5xl text-bark leading-tight">
            Crafting Roots, Empowering Families
          </h1>
          <p className="text-sm sm:text-base text-ink-muted max-w-2xl mx-auto font-body leading-relaxed">
            Crafted Roots is an artisan-first e-commerce cooperative created to bridge ancient Indian GI-certified craft clusters directly with conscious homes worldwide.
          </p>
        </div>

        {/* 3 Craft Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-paper p-6 rounded-3xl border border-sand-border space-y-3 shadow-xs">
            <div className="w-12 h-12 bg-turmeric-surface text-turmeric rounded-2xl flex items-center justify-center font-display font-bold text-lg">
              01
            </div>
            <h3 className="font-display font-bold text-lg text-bark">Kondapalli Toys</h3>
            <p className="text-xs text-ink-muted leading-relaxed font-body">
              Hand-carved from sacred Tella Poniki wood in Kondapalli, Andhra Pradesh. Each piece is painted using natural mineral dyes adhering to 400-year-old Shilpa Shastra guidelines.
            </p>
          </div>

          <div className="bg-paper p-6 rounded-3xl border border-sand-border space-y-3 shadow-xs">
            <div className="w-12 h-12 bg-peacock-surface text-peacock rounded-2xl flex items-center justify-center font-display font-bold text-lg">
              02
            </div>
            <h3 className="font-display font-bold text-lg text-bark">Etikoppaka Lacquer</h3>
            <p className="text-xs text-ink-muted leading-relaxed font-body">
              Lustrous wooden creations hand-turned on traditional lathes. Coated with organic tree lac and vibrant vegetable colors derived from turmeric, indigo, and madder root.
            </p>
          </div>

          <div className="bg-paper p-6 rounded-3xl border border-sand-border space-y-3 shadow-xs">
            <div className="w-12 h-12 bg-vermilion-light text-vermilion rounded-2xl flex items-center justify-center font-display font-bold text-lg">
              03
            </div>
            <h3 className="font-display font-bold text-lg text-bark">Mysore Agarbatti</h3>
            <p className="text-xs text-ink-muted leading-relaxed font-body">
              Pure hand-rolled incense sticks made from GI-certified Mysore Sandalwood oil, night-blooming jasmine, and natural halmaddi resins. Slow burning & deeply meditative.
            </p>
          </div>
        </div>

        <LacquerStripe />

        {/* Call to Action */}
        <div className="bg-bark p-8 sm:p-10 rounded-3xl text-sand text-center space-y-4">
          <h2 className="font-display font-black text-2xl sm:text-3xl text-paper">
            Support Certified GI Artisan Families
          </h2>
          <p className="text-xs sm:text-sm text-sand/80 max-w-lg mx-auto">
            100% of fair wages are paid directly to village artisans upon completing every piece.
          </p>
          <Link
            href="/shop"
            className="inline-block px-8 py-3.5 bg-turmeric text-white font-bold text-xs rounded-pill hover:bg-turmeric-dark transition shadow-lg"
          >
            Explore Authentic Heritage Catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
