import type { Metadata } from "next";

export const SITE_URL = "https://trocash.pt";
export const SITE_LOCALES = ["pt", "en", "uk"] as const;

export type SiteLocale = (typeof SITE_LOCALES)[number];

export function getLocalizedUrls(path: string): Record<SiteLocale, string> {
  const normalizedPath = path === "/" ? "" : `/${path.replace(/^\/+|\/+$/g, "")}`;

  return {
    pt: `${SITE_URL}${normalizedPath}${normalizedPath ? "/pt" : "/"}`,
    en: `${SITE_URL}${normalizedPath}/en`,
    uk: `${SITE_URL}${normalizedPath}/uk`,
  };
}

export function getLocalizedExchangeCategoryUrls(categorySlug: string): Record<SiteLocale, string> {
  const slug = encodeURIComponent(categorySlug);
  return {
    pt: `${SITE_URL}/exchange/pt/${slug}`,
    en: `${SITE_URL}/exchange/en/${slug}`,
    uk: `${SITE_URL}/exchange/uk/${slug}`,
  };
}

export function getLocalizedMetadata(
  path: string,
  locale: string,
): Pick<Metadata, "alternates" | "openGraph"> {
  const urls = getLocalizedUrls(path);
  const selectedLocale = SITE_LOCALES.find((supported) => supported === locale) ?? "pt";
  const canonical = urls[selectedLocale];

  return {
    alternates: {
      canonical,
      languages: {
        ...urls,
        "x-default": urls.pt,
      },
    },
    openGraph: {
      url: canonical,
      type: "website",
    },
  };
}
