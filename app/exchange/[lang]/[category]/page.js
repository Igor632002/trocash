import { notFound } from "next/navigation";
import ExchangePage from "../../ExchangePage.server";
import { HOME_PAGE_CONTENT } from "@/lib/uiResources";
import { getLocalizedExchangeCategoryUrls } from "@/lib/seo";

const supportedLanguages = ["pt", "en", "uk"];
const supportedCategorySlugs = new Set(HOME_PAGE_CONTENT.pt.categories.map(({ kind }) => kind));

export const dynamicParams = true;

export async function generateMetadata({ params }) {
  const { lang, category } = await params;
  if (!supportedLanguages.includes(lang) || !supportedCategorySlugs.has(category)) {
    notFound();
  }

  const categoryContent = HOME_PAGE_CONTENT[lang].categories.find(({ kind }) => kind === category);
  if (!categoryContent) notFound();

  const categoryDescription = categoryContent.description
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.!?]+$/, "");
  const localizedMetadata = {
    pt: {
      title: `${categoryContent.title} para troca no Algarve | troCASH`,
      description: `${categoryDescription}. Encontre anúncios locais para troca sem dinheiro em Faro, Lagos e Portimão.`,
    },
    en: {
      title: `${categoryContent.title} for exchange in the Algarve | troCASH`,
      description: `${categoryDescription}. Browse local listings to swap without money in Faro, Lagos, and Portimão.`,
    },
    uk: {
      title: `${categoryContent.title} для обміну в Алгарве | troCASH`,
      description: `${categoryDescription}. Знаходьте місцеві оголошення для обміну без грошей у Фару, Лагуші та Портімані.`,
    },
  }[lang];
  const urls = getLocalizedExchangeCategoryUrls(category);

  return {
    ...localizedMetadata,
    alternates: {
      canonical: urls[lang],
      languages: { ...urls, "x-default": urls.pt },
    },
    openGraph: {
      url: urls[lang],
      type: "website",
      ...localizedMetadata,
    },
  };
}

export default async function CategoryExchangePage({ params, searchParams }) {
  const { lang, category } = await params;

  if (!supportedLanguages.includes(lang) || !supportedCategorySlugs.has(category)) {
    notFound();
  }

  return <ExchangePage initialLang={lang} initialCategorySlug={category} searchParams={searchParams} />;
}
