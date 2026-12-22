"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { CAT_LOTTIE_MEDIA_QUERY } from "@/common/utils/cat-lottie-media";

// Solo se pide el chunk (lottie-web + animación) cuando se monta.
const CatLottie = dynamic(
  () => import("@/common/components/CatLottie"),
  { ssr: false },
);

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(CAT_LOTTIE_MEDIA_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const getSnapshot = () => window.matchMedia(CAT_LOTTIE_MEDIA_QUERY).matches;

const getServerSnapshot = () => false;

interface ResponsiveCatLottieProps {
  className?: string;
}

/** Gatito decorativo de /about: solo se monta (y descarga) desde `md`. */
export default function ResponsiveCatLottie({
  className,
}: ResponsiveCatLottieProps) {
  const isWide = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (!isWide) return null;

  return (
    <div aria-hidden="true" className={className}>
      <CatLottie />
    </div>
  );
}
