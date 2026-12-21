/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  distDir: process.env.NEXT_PUBLIC_CRAFT_PREVIEW==="1"?".next-preview":".next",
  // Keep development chunks as regular scripts, including the large Supabase client.
  webpack(config, {dev, isServer}) {
    if (dev && !isServer) config.plugins.push({apply(compiler){compiler.options.devtool="source-map";}});
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
