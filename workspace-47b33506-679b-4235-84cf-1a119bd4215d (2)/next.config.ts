import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";
// 👇 غيّر ده لاسم الريبو بتاعك على GitHub
const repoName = "REPO-NAME";

const nextConfig: NextConfig = {
  // للـ GitHub Pages: static export
  // للـ Vercel: غيّر ده لـ "standalone" أو امسحه
  output: "export",
  // مطلوب لـ GitHub Pages عشان الملفات تشتغل من subfolder
  basePath: isProd ? `/${repoName}` : "",
  images: {
    // GitHub Pages مفيهوش محرك تحسين الصور
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
