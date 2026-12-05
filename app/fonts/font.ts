import { Bricolage_Grotesque, Montserrat, Questrial } from "next/font/google";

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
