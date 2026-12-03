/** @type {import('next').NextConfig} */
// Static export: the whole site is plain HTML files in /out, ready for Cloudflare Pages.
const nextConfig = { output: "export", trailingSlash: false, images: { unoptimized: true } };
export default nextConfig;
