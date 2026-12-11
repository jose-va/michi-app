import {
  PRODUCT_BASE_PATH,
  isProductRoutePath,
} from "@/common/mappers/category-route.mapper";

export interface FooterLink {
  label: string;
  href: string;
}

export const FOOTER_SECTIONS: FooterLink[] = [
  { label: "Inicio", href: "/" },
  { label: "Carta", href: "/product" },
  { label: "Reservar", href: "/reservation" },
  { label: "Ubicación", href: "/location" },
  { label: "Conócenos", href: "/about" },
];

export const FOOTER_LEGAL: FooterLink[] = [
  { label: "Aviso legal", href: "/aviso-legal" },
  { label: "Privacidad", href: "/privacidad" },
  { label: "Cookies", href: "/cookies" },
];

export interface FooterContactItem {
  label: string;
  href: string;
  display?: string;
  external?: boolean;
  icon: "phone" | "whatsapp" | "instagram" | "mail";
}

export const FOOTER_CONTACT_TITLE = "Contacto";

export const FOOTER_CONTACT: FooterContactItem[] = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/michisushigranada",
    external: true,
    icon: "instagram",
  },
  {
    label: "WhatsApp",
    href: "https://api.whatsapp.com/send/?phone=34673821148",
    external: true,
    icon: "whatsapp",
  },
  {
    label: "Teléfono",
    href: "tel:+34673821148",
    display: "673 821 148",
    icon: "phone",
  },
  {
    label: "Correo",
    href: "mailto:michisushigranada@gmail.com",
    display: "michisushigranada@gmail.com",
    icon: "mail",
  },
];

export function getFooterYear(now: Date = new Date()): number {
  return now.getFullYear();
}

function normalizeFooterPath(path: string): string {
  if (path.length > 1 && path.endsWith("/")) {
    return path.slice(0, -1);
  }
  return path;
}

export function isCurrentFooterLink(href: string, pathname: string): boolean {
  // «Carta» también es la página actual en las rutas de categoría válidas
  // (no en una 404 bajo /product). Spec 014, RF-32.
  if (normalizeFooterPath(href) === PRODUCT_BASE_PATH) {
    return isProductRoutePath(pathname);
  }
  return normalizeFooterPath(href) === normalizeFooterPath(pathname);
}
