import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/shadcn/components/sonner";
import { TOAST_DURATION_MS } from "@/common/utils/toast-config";
import PageMenu from "@/common/components/layout/PageMenu";
import { UserProvider } from "@/common/components/provider/UserProvider";
import SessionNotice from "@/common/components/provider/SessionNotice";
import { ProductDialogProvider } from "@/common/components/pages/product/ProductDialogProvider";
import ServiceWorkerRegister from "@/common/components/pwa/ServiceWorkerRegister";
import { UserService } from "@/service/UserService";
import {
  bricolageGrotesque,
  cormorantGaramond,
  montserrat,
  questrial,
} from "./fonts/font";
import {
  HOME_DESCRIPTION,
  HOME_TITLE,
  sharedOpenGraph,
  sharedTwitter,
  TITLE_TEMPLATE,
} from "@/lib/shared-metadata";

export const metadata: Metadata = {
  metadataBase: new URL("https://michisushigranada.es"),
  title: {
    default: HOME_TITLE,
    template: TITLE_TEMPLATE,
  },
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: "./",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    other: {
      "facebook-domain-verification": "04i04zj28nxd9bnnk37h3zn4w5symu",
    },
  },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: "./",
    ...sharedOpenGraph,
  },
  twitter: {
    ...sharedTwitter,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
  icons: {
    icon: [{ url: "/icon.png", type: "image/png", sizes: "192x192" }],
    apple: [
      {
        url: "/icons/apple-touch-icon-180.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "Michi Sushi",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#100d0b",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await UserService.getProfile();
  return (
    <html
      lang="es"
      className={`${questrial.variable} ${bricolageGrotesque.variable} ${cormorantGaramond.variable} dark`}
      suppressHydrationWarning
    >
      <body
        className={`${montserrat.className} min-h-screen bg-[#100d0b] antialiased`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 -z-10 h-lvh w-screen scale-105 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(12,10,9,0.45)_100%),url('/background/background_michi.webp')] bg-cover bg-center blur-[5px] brightness-80"
        />
        <Analytics />
        <SpeedInsights />
        <Toaster
          position="top-center"
          richColors
          duration={TOAST_DURATION_MS}
        />
        <UserProvider initialUser={user}>
          <SessionNotice />
          <ServiceWorkerRegister />
          <ProductDialogProvider>
            <PageMenu user={user}>{children}</PageMenu>
          </ProductDialogProvider>
        </UserProvider>
      </body>
    </html>
  );
}
