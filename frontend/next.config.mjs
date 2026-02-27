/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: process.env.SULU_HOST ?? 'localhost',
        port: process.env.SULU_PORT ?? '8000',
        pathname: '/**',
      },
    ],
  },
  async rewrites() {
    return [];
  },
};

export default nextConfig;
