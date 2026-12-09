import type { NextConfig } from "next";

function readCloudinaryCloudName(): string {
  const direct =
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.CLOUDINARY_CLOUD_NAME?.trim();
  if (direct) return direct;
  const url = process.env.CLOUDINARY_URL?.trim() ?? "";
  const match = url.match(/^cloudinary:\/\/[^:]+:[^@]+@(.+)$/);
  return match ? match[1].trim() : "";
}

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: readCloudinaryCloudName(),
  },
  experimental: {
    // `<ViewTransition>` de React en las navegaciones (pasos de la reserva).
    viewTransition: true,
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  allowedDevOrigins: [
    "192.168.1.12",
  ],
  images: {
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
  onDemandEntries: {
    maxInactiveAge: 15 * 1000,
    pagesBufferLength: 5,
  },
};

export default nextConfig;
