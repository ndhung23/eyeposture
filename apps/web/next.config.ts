import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@eyeposture/i18n', '@eyeposture/shared-types'],
};

export default nextConfig;
