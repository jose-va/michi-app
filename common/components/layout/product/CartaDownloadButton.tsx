"use client";

import { Download } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shadcn/components/tooltip";

const CARTA_URL =
  "https://michisushigranada.es/carta_michi_sushi_granada.pdf";

// Tooltip normal de Radix: el toque abre la carta, como siempre.
export default function CartaDownloadButton() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={CARTA_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Descargar carta en PDF"
          className="filter-input h-10 w-10 shrink-0 justify-center p-0! text-zinc-200!"
        >
          <Download aria-hidden="true" className="size-5" />
        </a>
      </TooltipTrigger>
      <TooltipContent>Descargar carta en PDF</TooltipContent>
    </Tooltip>
  );
}
