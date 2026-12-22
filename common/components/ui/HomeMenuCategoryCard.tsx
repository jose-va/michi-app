"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRevealPhase } from "@/common/components/ui/RevealOnScroll";
import type { HomeMenuCategoryItem } from "@/common/utils/home-menu-categories";
import { getStaggeredRevealProps } from "@/common/utils/reveal-on-scroll";

interface HomeMenuCategoryCardProps {
  item: HomeMenuCategoryItem;
  index?: number;
}

export function HomeMenuCategoryCard({ item, index = 0 }: HomeMenuCategoryCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const revealPhase = useRevealPhase();
  const reveal = getStaggeredRevealProps(revealPhase, index);
  const showImage = item.hasPhoto && item.src !== null && !imageFailed;

  return (
    <div
      className={reveal.className ? `h-full w-full ${reveal.className}` : "h-full w-full"}
      style={reveal.style}
    >
      <Link
        href={item.href}
        className="group relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-zinc-950 p-6 text-center transition-[transform,box-shadow,border-color] duration-300 ease-out hover:z-10 hover:-translate-y-1 hover:border-white/25 hover:shadow-2xl hover:shadow-black/60 focus-visible:z-20 focus-visible:-translate-y-1 focus-visible:border-michi-sake/80 focus-visible:shadow-2xl focus-visible:shadow-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-michi-sake motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-visible:translate-y-0"
      >
        {showImage && item.src !== null && (
          <>
            <Image
              src={item.src}
              alt=""
              aria-hidden="true"
              fill
              loading="lazy"
              sizes={item.sizes}
              onError={() => setImageFailed(true)}
              className="pointer-events-none scale-105 object-cover object-center blur-[3px] transition-[filter,transform] duration-300 ease-out group-hover:blur-[2px] group-focus-visible:blur-[2px] motion-reduce:transition-none"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-black/60 transition-colors duration-300 ease-out group-hover:bg-black/55 group-focus-visible:bg-black/55 motion-reduce:transition-none"
            />
          </>
        )}
        <span className="relative z-10 text-xl font-semibold tracking-wide text-balance text-white sm:text-2xl">
          {item.label}
        </span>
      </Link>
    </div>
  );
}
