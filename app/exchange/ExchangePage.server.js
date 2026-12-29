import ExchangePage from "./ExchangePage.client";
import { fetchActiveOffers, fetchTopOffers } from "@/lib/dal/offers";
import { fetchCategories } from "@/lib/dal/categories";
import { fetchLocations } from "@/lib/dal/locality";

function publicOffer(offer) {
  const {
    id, owner_id, title, description, details, kind, area, wish,
    image_url, photo_urls, category_id, location_id, category, location,
  } = offer;
  return {
    id, owner_id, title, description, details, kind, area, wish,
    image_url, photo_urls, category_id, location_id, category, location,
  };
}

export default async function ExchangePageServer({ initialLang = "pt", initialCategorySlug, searchParams }) {
  const [offers, topOffers, categories, locations, params] = await Promise.all([
    fetchActiveOffers(),
    fetchTopOffers(16),
    fetchCategories(),
    fetchLocations(),
    searchParams,
  ]);
  const initialData = {
    offers: offers.map(publicOffer),
    topOffers: topOffers.map(publicOffer),
    categories,
    locations,
    searchParams: params || {},
  };

  return (
    <ExchangePage
      key={JSON.stringify([initialLang, initialCategorySlug, initialData.searchParams])}
      initialLang={initialLang}
      initialCategorySlug={initialCategorySlug}
      initialData={initialData}
    />
  );
}
