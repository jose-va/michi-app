import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // `<ViewTransition>` de React en las navegaciones (pasos de la reserva).
    viewTransition: true,
  },
  allowedDevOrigins: [
    "192.168.1.12",
  ],
  images: {
    qualities: [75, 90],
  },
  onDemandEntries: {
    maxInactiveAge: 15 * 1000,
    pagesBufferLength: 5,
  },
};

export default nextConfig;
