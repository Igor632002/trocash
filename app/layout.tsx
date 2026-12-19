import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals1.css";
import "./home-footer.css";
import SetLang from "./components/SetLang.client";
import { getLocalizedMetadata, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Troca de coisas e serviços no Algarve – Faro, Lagos, Portimão",
  description:
    "Descubra oportunidades de troca de objetos e serviços em Faro, Lagos, Portimão e outras cidades do Algarve. Conecte-se com a comunidade local e troque sem dinheiro.",
  ...getLocalizedMetadata("/", "pt"),
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const requestedLocale = (await headers()).get("x-trocash-locale");
  const lang = requestedLocale === "en" || requestedLocale === "uk" ? requestedLocale : "pt";

  return (
    <html lang={lang} data-scroll-behavior="smooth">
      <body>
        <SetLang />
        {children}
      </body>
    </html>
  );
}