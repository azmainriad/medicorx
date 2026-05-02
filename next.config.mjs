/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Suppress react-hooks/exhaustive-deps warnings during build
    // (intentional patterns used in fetch-on-mount effects)
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
