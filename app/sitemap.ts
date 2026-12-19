import type { MetadataRoute } from "next";
import { getLocalizedUrls, SITE_LOCALES } from "@/lib/seo";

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

export default function sitemap(): MetadataRoute.Sitemap {
  return localizedPages.flatMap((path) => {
    const urls = getLocalizedUrls(path);
    const languages = {
      ...urls,
      "x-default": urls.pt,
    };

    return SITE_LOCALES.map((locale) => ({
      url: urls[locale],
      alternates: { languages },
    }));
  });
}
