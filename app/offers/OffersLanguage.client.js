"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { copy, LANGUAGES } from "@/lib/uiResources";

const OffersLanguageContext = createContext(copy.pt);

export function OffersLanguage({ children }) {
  const [lang, setLang] = useState("pt");

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem("trocash-language");
    setLang(LANGUAGES.find(({ code }) => code === storedLanguage)?.code ?? "pt");
  }, []);

  return <OffersLanguageContext.Provider value={copy[lang]}>{children}</OffersLanguageContext.Provider>;
}

export function useOffersCopy() {
  return useContext(OffersLanguageContext);
}

export function OffersText({ textKey }) {
  const copy = useOffersCopy();
  return copy[textKey];
}
