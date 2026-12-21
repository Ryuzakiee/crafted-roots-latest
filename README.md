# Crafted Roots

Crafted Roots is an animated storefront for Indian handicrafts. Shoppers can explore hand-painted Kondapalli toys, Etikoppaka lacquerware and Mysore incense, compare product options and track their orders.

The opening brings a miniature village to life with a moving bullock cart, a dancer and peacocks. The cart returns in the basket to show how close the order is to free shipping.

## Store features

- Browse collections, search by craft or material, filter by price and save favourites.
- Swipe through product photos and videos, zoom in on details or navigate with arrow keys.
- Select variants, adjust quantities and apply a coupon before checkout.
- Look up an order as a guest or sign in to view order history.
- Skip the opening or use the device’s reduced motion setting.

## Technologies used

| Area | Technology |
| --- | --- |
| Web application | Next.js 14 App Router, React 18, JavaScript |
| Interface | Tailwind CSS, PostCSS, Lucide React, Cormorant Garamond and DM Sans |
| Animation | HTML Canvas 2D, SVG, CSS keyframes, Web Animations API, Intersection Observer |
| Catalog and accounts | Supabase PostgreSQL, Auth and Storage |
| Payments and shipping | Razorpay and Shiprocket |
| Hosting configuration | Vercel |

## Preview the storefront

With Node.js 22 or 24 and npm installed, run these commands from the repository root.

```sh
npm ci
npm run preview
```

Open [the local store](http://127.0.0.1:3000) after the build completes. The sample catalog includes generated product illustrations. Preview mode disables orders, payments and review submission. Account features require Supabase.

## Connect services

1. Copy `.env.example` to `.env.local` and supply your own values. Keep the Supabase service role key, payment secret and shipping credentials on the server.
2. Review [the database schema](supabase/schema.sql) before applying it to a new Supabase project. Configure Auth, Storage and the catalog.
3. Set the site URL and configure Razorpay and Shiprocket with test credentials. Leave preview mode off.
4. Run `npm run dev` for development or `npm run build` followed by `npm start` for an optimized build.

Run `node tests/basket.mjs` to check pricing, quantities and coupons. See [the storefront guide](STOREFRONT.md) for staging checks before accepting live orders.
