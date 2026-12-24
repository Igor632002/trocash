"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { fetchOfferById } from "@/lib/dal/offers";
import { copy as UI_COPY } from "@/lib/uiResources";
import OfferDetails from "./OfferDetails";

export default function OwnerOffer({ id, requestedLanguage }) {
  const [result, setResult] = useState({ loading: true });

  useEffect(() => {
    let active = true;

    async function loadOffer() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;

        const ownerId = data?.session?.user?.id;
        const offer = ownerId ? await fetchOfferById(id, { ownerId }) : null;
        if (active) setResult({ offer });
      } catch (error) {
        console.error("Failed to load owner offer", error);
        if (active) setResult({ error });
      }
    }

    loadOffer();
    return () => { active = false; };
  }, [id]);

  if (result.loading) {
    const language = ["pt", "en", "uk"].includes(requestedLanguage) ? requestedLanguage : "pt";
    return <p style={{ padding: 40, textAlign: "center" }}>{UI_COPY[language].offerLoading}</p>;
  }
  if (result.error) throw result.error;
  if (!result.offer) notFound();

  return <OfferDetails offer={result.offer} requestedLanguage={requestedLanguage} />;
}
