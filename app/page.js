import Opening from '@/components/storefront/Opening';
import HeroCarousel from '@/components/storefront/HeroCarousel';
import CategoryGrid from '@/components/storefront/CategoryGrid';
import ProductHorizontalRow from '@/components/storefront/ProductHorizontalRow';
import {getCatalog} from '@/lib/catalog-server';
import { getImageUrl } from '@/lib/utils';
import Link from 'next/link';
import { ArrowRight, Award } from 'lucide-react';

export const revalidate = 0; // Dynamic live rendering on every request

export default async function HomePage() {
  const { banners, categories, products, sections, unavailable } = await getCatalog(true);

  return (
    <div className="space-y-0 font-body">
      {/* Intro 1 = Carve and paint, 2 = Procession, 3 = Peacock */}
      <Opening variant={1} />
      {/* 1. Hero Carousel */}
      <HeroCarousel banners={banners} />
      {unavailable&&<p className="p-6 text-center" role="alert">The catalog is taking longer than usual. <a className="underline" href="/shop">Try again</a></p>}



      {/* Default Fallback Category Grid if no custom sections exist */}
      {sections.length === 0 && (
        <>
          <section className="py-10 bg-sand groups">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-3xl mx-auto mb-6">
                <h2 className="font-display font-black text-2xl sm:text-3xl text-bark">
                  Shop by craft
                </h2>
              </div>
              <CategoryGrid categories={categories} />
            </div>
          </section>



          <section className="py-10 bg-paper shelf">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-display font-black text-2xl sm:text-3xl text-bark">
                    Handpicked for you
                  </h2>
                </div>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 text-xs font-bold text-turmeric-dark hover:text-turmeric transition"
                >
                  View all <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Single Row Horizontal Scroll Carousel (5 PC, 3 Mobile) */}
              <ProductHorizontalRow products={products} />
            </div>
          </section>
        </>
      )}

      {/* DYNAMIC HOME PAGE SECTIONS WITH CRISP UNBLURRED TOP HERO BANNERS & FADE-IN ANIMATION */}
      {sections.map((sec) => {
        const themeBgMap = {
          turmeric: 'bg-[#8C5E0D]/10',
          peacock: 'bg-[#0F3B36]/10',
          vermilion: 'bg-[#5E1A1A]/10',
          bark: 'bg-[#3D261A]/10',
          sand: 'bg-sand',
          paper: 'bg-paper',
        };
        const sectionBg = themeBgMap[sec.color_theme] || 'bg-sand';

        return (
          <div key={sec.id} className="space-y-0 animate-in fade-in duration-700">
            {/* Crisp 100% Sharp Section Top Divider Banner Image (No text, no dark blur) */}
            {sec.banner_image_url && (
              <div className="w-full max-h-72 sm:max-h-96 overflow-hidden bg-sand border-y border-sand-border shadow-xs">
                <img
                  src={getImageUrl(sec.banner_image_url)}
                  alt={sec.title}
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-101"
                />
              </div>
            )}

            <section className={`py-10 ${sectionBg} relative border-b border-sand-border/40`}>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Clean Centered Section Header */}
                <div className="text-center max-w-3xl mx-auto mb-8 space-y-1">
                  <h2 className="font-display font-black text-2xl sm:text-3xl text-bark">
                    {sec.title}
                  </h2>
                  {sec.subtitle && (
                    <p className="text-xs sm:text-sm text-ink-muted leading-relaxed font-body">
                      {sec.subtitle}
                    </p>
                  )}
                  <div className="w-20 h-1 bg-gradient-to-r from-turmeric via-peacock to-vermilion rounded-full mx-auto mt-2.5" />
                </div>

                {/* 1. Category Callout Type (3 Desktop, 2 Mobile single-row scroll) */}
                {sec.section_type === 'category_callout' && (
                  <CategoryGrid
                    colorTheme={sec.color_theme}
                    categories={
                      Array.isArray(sec.items) && sec.items.length > 0
                        ? categories.filter((c) => sec.items.includes(c.id))
                        : categories
                    }
                  />
                )}

                {/* 2. Product Display Type (5 Desktop, 3 Mobile single-row scroll) */}
                {sec.section_type === 'product_display' && (
                  <ProductHorizontalRow
                    colorTheme={sec.color_theme}
                    products={
                      Array.isArray(sec.items) && sec.items.length > 0
                        ? products.filter((p) => sec.items.includes(p.id))
                        : products
                    }
                  />
                )}

                {/* 3. Story Banner Manifesto Type */}
                {sec.section_type === 'story_banner' && sec.items?.[0] && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-paper p-6 sm:p-10 rounded-3xl border border-sand-border shadow-artisanal">
                    <div className="lg:col-span-5 relative">
                      <div className="relative aspect-4/3 rounded-3xl overflow-hidden shadow-2xl border-4 border-sand bg-sand">
                        <img
                          src={sec.items[0].image_url || 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80'}
                          alt={sec.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>

                    <div className="lg:col-span-7 space-y-4">
                      {sec.items[0].badge && (
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-pill bg-turmeric-light text-turmeric-dark text-xs font-bold">
                          <Award className="w-3.5 h-3.5" /> {sec.items[0].badge}
                        </div>
                      )}

                      <h3 className="font-display font-black text-2xl sm:text-3xl text-bark leading-tight">
                        {sec.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-ink-muted leading-relaxed font-body">
                        {sec.items[0].body_text}
                      </p>

                      <div className="pt-2">
                        <Link
                          href={sec.items[0].cta_link || '/shop'}
                          className="px-6 py-2.5 bg-bark text-white font-bold text-xs rounded-pill hover:bg-bark-light transition shadow-md inline-block"
                        >
                          {sec.items[0].cta_text || 'Explore Craft'}
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </section>
          </div>
        );
      })}
      <section className="story-panel">
        <img src="/craft/studio.webp" loading="lazy" alt="A collection of hand-painted Kondapalli village figures"/>
        <div><span className="kicker"><i/>From the workshop</span>
        <h2>A village in miniature</h2>
        <p>Look closely at a Kondapalli cart. The wheels, the yoke and even the oxen’s horns are separate pieces of wood, carved and joined before the first brushstroke.</p>
        <Link href="/about">Meet the crafts <ArrowRight size={18}/></Link></div>
      </section>
    </div>
  );
}
