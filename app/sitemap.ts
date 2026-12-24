import type { MetadataRoute } from "next";
import { HOME_PAGE_CONTENT } from "@/lib/uiResources";
import { getLocalizedExchangeCategoryUrls, getLocalizedUrls, SITE_LOCALES } from "@/lib/seo";

const localizedPages = [
  "/",
  "/contact",
  "/exchange",
  "/how",
  "/project",
  "/rules",
  "/safety",
  "/sustainable",
  "/worldwide",
];

const localizedCategoryPages = HOME_PAGE_CONTENT.pt.categories.flatMap(({ kind }) => {
  const urls = getLocalizedExchangeCategoryUrls(kind);
  const languages = {
    ...urls,
    "x-default": urls.pt,
  };

  return SITE_LOCALES.map((locale) => ({
    url: urls[locale],
    alternates: { languages },
  }));
});

export default function sitemap(): MetadataRoute.Sitemap {
  const localizedPageUrls = localizedPages.flatMap((path) => {
    const urls = getLocalizedUrls(path);
    const languages = { ...urls, "x-default": urls.pt };

    return SITE_LOCALES.map((locale) => ({
      url: urls[locale],
      alternates: { languages },
    }));
  });

  return [...localizedPageUrls, ...localizedCategoryPages];
}
