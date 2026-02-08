/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'https',
        hostname: 'ideogram.ai',
      },
      {
        protocol: 'https',
        hostname: '*.ideogram.ai',
      },
      {
        protocol: 'https',
        hostname: 'bhzbpmsumjaqiagdfcaf.supabase.co',
      },
    ],
  },
}

module.exports = nextConfig
