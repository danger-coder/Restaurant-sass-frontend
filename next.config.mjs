/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow production API URL to be set at build time
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
  images: {
    unoptimized: true, // Bypass Next.js optimizer — external CDNs (Unsplash, Cloudinary) serve pre-optimised images
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
};

export default nextConfig;
