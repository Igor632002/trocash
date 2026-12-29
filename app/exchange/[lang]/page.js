import { notFound } from "next/navigation";
import ExchangePage from "../ExchangePage.server";
import { getLocalizedMetadata } from "@/lib/seo";

const supportedLanguages = ["pt", "en", "uk"];

export const dynamicParams = false;

export function generateStaticParams() {
  return supportedLanguages.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  return getLocalizedMetadata("/exchange", lang);
}

export default async function LocalizedExchangePage({ params, searchParams }) {
  const { lang } = await params;

  if (!supportedLanguages.includes(lang)) {
    notFound();
  }

  return <ExchangePage initialLang={lang} searchParams={searchParams} />;
}
