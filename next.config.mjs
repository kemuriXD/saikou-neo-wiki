import { createMDX } from 'fumadocs-mdx/next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
import { basePath } from './lib/base-path.mjs';

/** @type {import('next').NextConfig} */
const config = {
  output: 'export',
  basePath,
  images: { unoptimized: true },
  trailingSlash: false,
  reactStrictMode: true,
};

// The build moves the text files from /wiki/md up to /wiki. The dev server
// has no build step, so it serves them from the same addresses with a rewrite.
// Rewrites need a server, so dev runs without static export. The build still
// exports and checks every route.
/** @type {import('next').NextConfig} */
const devConfig = {
  ...config,
  output: undefined,
  rewrites: async () => [
    // Paths already under /md and Next's own files are left alone.
    { source: '/:file((?!md/|_next/).+\\.(?:md|txt))', destination: '/md/:file' },
  ],
};

const withMDX = createMDX();

export default function nextConfig(phase) {
  return withMDX(phase === PHASE_DEVELOPMENT_SERVER ? devConfig : config);
}
