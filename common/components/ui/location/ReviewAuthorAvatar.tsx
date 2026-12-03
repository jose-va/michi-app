// Spec 004 T20 (RF-4, RNF-7; plan D11) — Avatar del autor de una reseña.
// <img> propio sin optimizador de Next (el servidor no descarga ni guarda
// fotos de Google, RF-8), sin enviar el referente a Google y, si la carga
// falla, se omite sin hueco ni inicial de respaldo.
"use client";

import { useState } from "react";

export default function ReviewAuthorAvatar({
  src,
  authorName,
}: {
  src: string;
  authorName: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      alt={`Foto de ${authorName}`}
      width={40}
      height={40}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-10 w-10 shrink-0 rounded-full object-cover"
    />
  );
}
