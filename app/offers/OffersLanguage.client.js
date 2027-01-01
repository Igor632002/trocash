"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { copy, LANGUAGES } from "@/lib/uiResources";
import { getOfferImageAlt } from "@/lib/offerImageAlt";

const OffersLanguageContext = createContext(copy.pt);
const OffersLanguageCodeContext = createContext("pt");

export function OffersLanguage({ children }) {
  const [lang, setLang] = useState("pt");

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem("trocash-language");
    setLang(LANGUAGES.find(({ code }) => code === storedLanguage)?.code ?? "pt");
  }, []);

  return (
    <OffersLanguageCodeContext.Provider value={lang}>
      <OffersLanguageContext.Provider value={copy[lang]}>{children}</OffersLanguageContext.Provider>
    </OffersLanguageCodeContext.Provider>
  );
}

export function useOffersCopy() {
  return useContext(OffersLanguageContext);
}

export function OffersText({ textKey }) {
  const copy = useOffersCopy();
  return copy[textKey];
}

export function OffersImage({ src, title, hasOfferImage }) {
  const copy = useOffersCopy();
  return <img src={src} alt={hasOfferImage ? getOfferImageAlt(title, copy) : ""} />;
}

export function OffersOfferLink({ id, className, children }) {
  const lang = useContext(OffersLanguageCodeContext);
  return <a className={className} href={`/offers/${encodeURIComponent(id)}?lang=${lang}`}>{children}</a>;
}
