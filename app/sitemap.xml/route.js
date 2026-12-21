import { INITIAL_PRODUCTS, INITIAL_CATEGORIES } from '@/lib/seed-data';

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://craftedroots.in';

  const staticPages = [
    '',
    '/shop',
    '/about',
    '/contact',
    '/order-lookup',
    '/account/login',
    '/account/register',
  ];

  const productUrls = INITIAL_PRODUCTS.map(
    (p) => `/product/${p.slug}`
  );

  const categoryUrls = INITIAL_CATEGORIES.map(
    (c) => `/shop?category=${c.slug}`
  );

  const allUrls = [...staticPages, ...productUrls, ...categoryUrls];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${allUrls
    .map(
      (url) => `
    <url>
      <loc>${baseUrl}${url}</loc>
      <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
      <changefreq>daily</changefreq>
      <priority>${url === '' ? '1.0' : '0.8'}</priority>
    </url>`
    )
    .join('')}
</urlset>`;

  return new Response(sitemapXml, {
    headers: {
      'Content-Type': 'application/xml',
    },
  });
}
