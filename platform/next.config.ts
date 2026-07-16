import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // GitHub Pages proje sitesi için: https://<kullanici>.github.io/<repo>/
  // CI'da BASE_PATH="/<repo-adi>" olarak verilir; lokalde boş kalır.
  basePath: process.env.BASE_PATH ?? "",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
