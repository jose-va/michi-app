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
          aria-label="Visualizar carta (se abre en una pestaña nueva)"
          className="flex items-center"
        >
          <Download className="size-7 text-white hover:scale-105 hover:cursor-pointer hover:text-white" />
        </a>
      </TooltipTrigger>
      <TooltipContent>Visualizar carta</TooltipContent>
    </Tooltip>
  );
}
