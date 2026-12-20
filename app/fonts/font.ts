import {
  Bricolage_Grotesque,
  Cormorant_Garamond,
  Montserrat,
  Questrial,
  Yuji_Syuku,
} from "next/font/google";

export const montserrat = Montserrat({ subsets: ["latin"] });

export const questrial = Questrial({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-questrial",
});

export const bricolageGrotesque = Bricolage_Grotesque({
  weight: "500",
  subsets: ["latin"],
  variable: "--font-bricolage",
});

export const cormorantGaramond = Cormorant_Garamond({
  weight: ["400", "500"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-cormorant",
});

export const yujiSyuku = Yuji_Syuku({
  weight: "400",
  preload: false,
  display: "swap",
  variable: "--font-yuji-syuku",
});
