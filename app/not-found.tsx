import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/shadcn/components/button";
import { NOT_FOUND_TEXT } from "@/common/utils/not-found-content";
import { NOT_FOUND_TITLE } from "@/lib/shared-metadata";

export const metadata: Metadata = {
  title: NOT_FOUND_TITLE,
  // `null` anula el `robots: index, follow` heredado del layout raíz: la única
  // meta `robots` es la `noindex` que Next añade a todo 404 (spec 014, RF-31).
  robots: null,
};

export default function NotFound() {
  return (
    <section className="w-full bg-black/60 px-4 py-16 backdrop-blur-md md:py-24">
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 text-center">
        <h1 className="text-3xl font-extrabold text-white md:text-4xl">{NOT_FOUND_TEXT.heading}</h1>
        <p className="leading-relaxed font-normal text-zinc-300">{NOT_FOUND_TEXT.body}</p>
        <Button
          asChild
          size="lg"
          className="btn-michi-glow w-fit bg-primary font-semibold hover:bg-primary!"
        >
          <Link href={NOT_FOUND_TEXT.ctaHref}>{NOT_FOUND_TEXT.cta}</Link>
        </Button>
      </div>
    </section>
  );
}
