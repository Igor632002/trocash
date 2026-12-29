"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import HomeView from "../components/HomeView";
import { copy as uiCopy, LANGUAGES } from "@/lib/uiResources";
import { getInitialExchangeView, getVisibleListings } from "@/lib/uiHelpers";
import { useAuth } from "@/lib/hooks/useAuth";
import { useOffers } from "@/lib/hooks/useOffers";
import { useCategories } from "@/lib/hooks/useCategories";
import { useLocations } from "@/lib/hooks/useLocations";

export default function ExchangePage({ initialLang = "pt", initialCategorySlug, initialData }) {
  const [initialView] = useState(() => getInitialExchangeView({
    offers: initialData.offers,
    topOffers: initialData.topOffers,
    categories: initialData.categories,
    categorySlug: initialCategorySlug,
    searchParams: initialData.searchParams,
  }));
  const [lang, setLang] = useState(initialLang);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [placeholder] = useState("");
  const [category, setCategory] = useState(initialView.category);
  //const [category, setCategory] = useState("");
  const [have, setHave] = useState("");
  const [want, setWant] = useState(initialView.want);
  const [locationId, setLocationId] = useState("");
  // Фактично застосовані фільтри

  const [searchFilters, setSearchFilters] = useState(initialView.searchFilters);

  const [searchTab, setSearchTab] = useState("Procuro");
  const [searchOpen, setSearchOpen] = useState(false);
  const [premiumOpen, setPremiumOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [wishlistReturnTo, setWishlistReturnTo] = useState(null);
  const [newWishOpen, setNewWishOpen] = useState(false);
  const [newOfferOpen, setNewOfferOpen] = useState(false);

  const copy = uiCopy[lang] || uiCopy.pt;
  const router = useRouter();

  const { user } = useAuth();
  const {
    offers,
    visibleListings,
    setVisibleListings,
    isTopList,
    setIsTopList,
    loading,
    notice,
    photos,
    addPhotos,
    removePhoto,
    form,
    setForm,
    addOffer,
    proposeExchange,
  } = useOffers({
    user, copy, category, onPublished: () => setNewOfferOpen(false),
    initialOffers: initialData.offers,
    initialVisibleListings: initialView.visibleListings,
    initialIsTopList: initialView.isTopList,
  });
  const { categoriesList } = useCategories(initialData.categories);
  const { locationsList } = useLocations(initialData.locations);
  const searchManuallyApplied = useRef(false);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Stylesheets of /exchange conflict with the home page ones; on browser back/forward
  // to any non-exchange page do a full document reload instead of a client navigation.
  // The listener is intentionally not removed on unmount: Next unmounts this page before
  // popstate listeners run, so a cleanup would remove it before it could fire.
  useEffect(() => {
    if (window.__exchangePopstateReload) return;
    window.__exchangePopstateReload = true;
    window.addEventListener("popstate", () => {
      if (window.location.pathname.startsWith("/exchange")) return;
      setTimeout(() => window.location.reload(), 0);
    });
  }, []);

  useEffect(() => {
    if (searchManuallyApplied.current || new URLSearchParams(window.location.search).get("view") !== "all") return;
    setCategory("Todas");
    setVisibleListings(offers.length ? getVisibleListings({ offers }) : []);
    setIsTopList(false);
  }, [offers, setVisibleListings, setIsTopList]);

  // Apply the category slug from the route, or a category ID from legacy URLs.
  useEffect(() => {
    if (categoriesList.length === 0) return;
    const categoryId = new URLSearchParams(window.location.search).get("categoryId");
    if (!initialCategorySlug && !categoryId) return;
    const match = initialCategorySlug
      ? categoriesList.find((c) => c.slug === initialCategorySlug)
      : categoriesList.find((c) => String(c.id) === categoryId);
    if (!match) {
      console.warn("No active database category found for", initialCategorySlug || categoryId);
      return;
    }
    const id = String(match.id);
    setCategory(id);
    setSearchFilters((prev) => ({ ...prev, category: id }));
    setVisibleListings(getVisibleListings({ offers, category: id, locationId: "Todas" }));
    setIsTopList(false);
  }, [initialCategorySlug, offers, categoriesList, setVisibleListings, setIsTopList]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("q")?.trim();
    if (!query) return;

    const requestedCategoryId = params.get("categoryId");
    let categoryFilter = "Todas";
    if (initialCategorySlug || requestedCategoryId) {
      if (categoriesList.length === 0) return;
      const match = initialCategorySlug
        ? categoriesList.find((item) => item.slug === initialCategorySlug)
        : categoriesList.find((item) => String(item.id) === requestedCategoryId);
      if (!match && initialCategorySlug) {
        console.warn("No active database category found for category slug", initialCategorySlug);
        return;
      }
      if (match) categoryFilter = String(match.id);
    }

    searchManuallyApplied.current = true;
    setCategory(categoryFilter);
    setHave("");
    setWant(query);
    setLocationId("Todas");
    setSearchFilters({
      category: categoryFilter,
      have: "",
      want: query,
      locationId: "Todas",
    });
    setVisibleListings(getVisibleListings({
      offers,
      category: categoryFilter,
      want: query,
      locationId: "Todas",
    }));
    setIsTopList(false);
  }, [initialCategorySlug, offers, categoriesList, setVisibleListings, setIsTopList]);

  const changeLang = (code) => {
    setLang(code);
    const categoryPath = initialCategorySlug ? `/${encodeURIComponent(initialCategorySlug)}` : "";
    window.history.replaceState(null, "", `/exchange/${code}${categoryPath}${window.location.search}`);
  };

  const handleSearch = (overrides = {}) => {
    searchManuallyApplied.current = true;
    const next = { category, have, want, locationId, ...overrides };
    // treat empty (placeholder) as 'Todas' for applied filters
    next.category = next.category || "Todas";
    next.locationId = next.locationId || "Todas";
    setSearchFilters(next);
    setVisibleListings(getVisibleListings({ offers, ...next }));
    setIsTopList(false);
  };

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <HomeView
      copy={copy}
      LANGUAGES={LANGUAGES}
      lang={lang}
      setLang={changeLang}
      languageOpen={languageOpen}
      setLanguageOpen={setLanguageOpen}

      user={user}

      offers={offers}
      loading={loading}
      notice={notice}
      placeholder={placeholder}

      category={category}
      setCategory={setCategory}

      have={have}
      setHave={setHave}

      want={want}
      setWant={setWant}

      locationId={locationId}
      setLocationId={setLocationId}

      searchTab={searchTab}
      setSearchTab={setSearchTab}

      searchOpen={searchOpen}
      setSearchOpen={setSearchOpen}
      handleSearch={handleSearch}
      visibleListings={visibleListings}
      isTopList={isTopList}
      searchFilters={searchFilters}

      addPhotos={addPhotos}
      photos={photos}
      removePhoto={removePhoto}

      form={form}
      setForm={setForm}
      addOffer={addOffer}
      proposeExchange={proposeExchange}

      categoriesList={categoriesList}
      locationsList={locationsList}

      premiumOpen={premiumOpen}
      setPremiumOpen={setPremiumOpen}

      accountOpen={accountOpen}
      setAccountOpen={setAccountOpen}

      wishlistOpen={wishlistOpen}
      setWishlistOpen={setWishlistOpen}
      wishlistReturnTo={wishlistReturnTo}
      setWishlistReturnTo={setWishlistReturnTo}

      newWishOpen={newWishOpen}
      setNewWishOpen={setNewWishOpen}

      newOfferOpen={newOfferOpen}
      setNewOfferOpen={setNewOfferOpen}

      router={router}
      scrollTo={scrollTo}
    />
  );
}
