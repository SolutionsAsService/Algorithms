import type { NextConfig } from "next";

// A plain static export: the site is committed pre-built in site/ and served as files.
const config: NextConfig = {
  output: "export",
  distDir: "site",
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default config;
