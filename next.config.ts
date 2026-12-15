import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["whereas-tend-stadium-infants.trycloudflare.com"],
  serverExternalPackages: ["mongoose", "bcryptjs", "jsonwebtoken"],
};

export default nextConfig;
