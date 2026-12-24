import { notFound } from "next/navigation";
import { fetchOfferById } from "@/lib/dal/offers";
import OfferDetails from "./OfferDetails";
import OwnerOffer from "./OwnerOffer.client";

export default async function OfferPage({ params, searchParams }) {
  const { id } = await params;
  const { lang: requestedLanguage } = await searchParams;
  if (typeof id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    notFound();
  }

  const offer = await fetchOfferById(id);
  if (!offer) {
    return <OwnerOffer key={id} id={id} requestedLanguage={requestedLanguage} />;
  }

  return <OfferDetails offer={offer} requestedLanguage={requestedLanguage} />;
}
