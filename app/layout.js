import './globals.css';
import './village.css';
import StoreShell from '@/components/layout/StoreShell';
import { CartProvider } from '@/lib/context/CartContext';
import { WishlistProvider } from '@/lib/context/WishlistContext';

export const metadata = {
  title: 'Crafted Roots | GI-Tagged Authentic Indian Handicrafts',
  description: 'Authentic Kondapalli Toys, Etikoppaka Lacquerware, and Mysore Incense directly from artisan co-ops.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;800;900&family=Outfit:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-sand text-ink antialiased min-h-screen flex flex-col font-body selection:bg-turmeric selection:text-white">
        <CartProvider>
          <WishlistProvider>
            <StoreShell>{children}</StoreShell>
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
