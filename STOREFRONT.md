# Crafted Roots storefront

Use Node.js 22 or 24 with npm. Run these commands inside the extracted crafted-roots folder.

## Local design preview

```sh
npm ci
npm run preview
```

The preview creates an optimized build in .next-preview. When ready, open http://127.0.0.1:3000 in your browser. To use another port, run `npm run preview -- -p 3052`. Press Ctrl+C to stop.

The preview uses six example products and its own saved basket and wishlist. The four lacquerware and incense illustrations are generated display samples. Some gallery slides show a close detail of the first photo. The cart and figure photos come from the project. Orders, payment and review submission are disabled in this mode. Account, support links and order lookups still use configured services. Use test accounts only.

The original village intro plays once in each browser tab on a fresh home visit. Skip it with Escape. Open a new private window to see it again. With reduced motion enabled the store opens directly.

## Connected storefront

Use environment settings from .env.example and your own provider credentials. Supabase credentials are read from environment variables. Check the target project before enabling any customer actions. Leave NEXT_PUBLIC_CRAFT_PREVIEW unset. Build and start with the following commands.

```sh
npm run build
npm start
```

The homepage, shop and product pages read the same public catalog. The village cart leads the carousel, followed by active store banners. Custom home sections still follow the configured order. Uploaded product imagery, stock, coupon eligibility and prices depend on the connected database. Check all uploaded images and banner links before publishing. The storefront uses a lotus placeholder when a media request fails.

## Checks before launch

Run `node tests/basket.mjs` for pricing, variants, stock and coupon checks. Test orders only with a staging database, Razorpay test keys and test shipping configuration. The storefront requires configured payment credentials and a successfully saved pending order. The existing order flow reserves stock before payment. Review release of unpaid reservations and confirm webhook and shipping behavior in staging before accepting payments.

The original project README describes the earlier release. This guide takes precedence for storefront preview and checkout. Admin pages have not been redesigned.
