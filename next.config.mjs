import { createMDX } from 'fumadocs-mdx/next';

/** @type {import('next').NextConfig} */
const config = {
  output: 'export',
  basePath: '/wiki',
  images: { unoptimized: true },
  trailingSlash: false,
  reactStrictMode: true,
};

const withMDX = createMDX();

export default withMDX(config);
