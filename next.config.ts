import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // 경고: 빌드 중 ESLint 검사를 무시합니다.
    ignoreDuringBuilds: true,
  }
};

export default nextConfig;
