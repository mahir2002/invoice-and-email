/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  env: {
    RESEND_API_KEY: 're_3kZwHAse_KbPMDwrmFodA6tg3vgjt251g',
    EMAIL_FROM: 'AutoFlow <noreply@webtechs.site>',
    NEXT_PUBLIC_BASE_URL: 'http://localhost:3000'
  },
  serverExternalPackages: ['@prisma/client', 'bcrypt'],
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      net: false,
      tls: false,
      fs: false,
      path: false,
    };
    return config;
  },
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000']
    }
  },
  // Environment variables are automatically loaded from .env.local by Next.js
  // We don't need to explicitly specify them here
}

export default nextConfig
