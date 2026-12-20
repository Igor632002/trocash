"use client";

import React, { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { useOffers } from "@/lib/hooks/useOffers";
import { useCategories } from "@/lib/hooks/useCategories";
import { useLocations } from "@/lib/hooks/useLocations";
import NewOfferModal from "@/app/components/home/NewOfferModal";
import { copy as uiCopy, LANGUAGES } from "@/lib/uiResources";

export default function NewOfferPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo") || "/offers";
  const { user, loading: authLoading } = useAuth();
  const [lang, setLang] = React.useState(null);
  const copy = uiCopy[lang || "pt"];
  const [category, setCategory] = React.useState("");
  const { categoriesList } = useCategories();
  const { locationsList } = useLocations();
  const { loading, notice, photos, addPhotos, removePhoto, form, setForm, addOffer } = useOffers({
    user,
    copy,
    category,
    onPublished: () => router.push(returnTo),
  });

  const [newOfferOpen, setNewOfferOpen] = React.useState(false);
  const [wishlistOpen, setWishlistOpen] = React.useState(false);
  const [heroActive, setHeroActive] = React.useState(null);

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem("trocash-language");
    setLang(LANGUAGES.find(({ code }) => code === storedLanguage)?.code ?? "pt");
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/auth");
      return;
    }
    if (!authLoading && user) {
      setNewOfferOpen(true);
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    setForm((prev) => ({ ...prev, category }));
  }, [category, setForm]);

  if (authLoading || !newOfferOpen || !lang) {
    return <main className="site-shell tc-page" style={{ padding: 20 }}>{copy.offerLoading}</main>;
  }

  return (
    <main className="site-shell tc-page">
      <NewOfferModal
        copy={copy}
        newOfferOpen={newOfferOpen}
        setNewOfferOpen={setNewOfferOpen}
        setWishlistOpen={setWishlistOpen}
        setHeroActive={setHeroActive}
        onBack={() => router.push(returnTo)}
        onClose={() => router.push(returnTo)}
        showBackButton={true}
        addOffer={addOffer}
        category={category}
        setCategory={setCategory}
        categoriesList={categoriesList}
        locationsList={locationsList}
        form={form}
        setForm={setForm}
        photos={photos}
        addPhotos={addPhotos}
        removePhoto={removePhoto}
        loading={loading}
        notice={notice}
      />

      <div style={{ padding: 20, textAlign: "center" }}>
        <button
          type="button"
          className="nav-btn"
          onClick={() => router.push("/offers")}
        >
          {copy.backToOffers}
        </button>
      </div>
    </main>
  );
}
