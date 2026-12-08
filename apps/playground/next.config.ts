import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  // Workspace packages ship compiled ESM; nothing to transpile.
};

export default config;
