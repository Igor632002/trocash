"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import AccountModal from "@/app/components/home/AccountModal";
import { fetchActiveOffers } from "@/lib/dal/offers";
import { useAuth } from "@/lib/hooks/useAuth";
import type { LangCode } from "@/lib/uiResources";
import { ArrowRight } from "./Icons";

type HomeProfileCTAProps = {
  label: string;
  copy: Record<string, string>;
  lang: LangCode;
};

export function HomeProfileCTA({ label, copy, lang }: HomeProfileCTAProps) {
  const [accountOpen, setAccountOpen] = useState(false);
  const { user } = useAuth();

  return (
    <>
      <button className="gold-button" type="button" onClick={() => setAccountOpen(true)}>
        {label}
        <ArrowRight size={18} />
      </button>
      <HomeProfileModal
        copy={copy}
        lang={lang}
        user={user}
        accountOpen={accountOpen}
        setAccountOpen={setAccountOpen}
      />
    </>
  );
}

type HomeProfileModalProps = {
  copy: Record<string, string>;
  lang: LangCode;
  user: User | null;
  accountOpen: boolean;
  setAccountOpen: (open: boolean) => void;
};

export function HomeProfileModal({ copy, lang, user, accountOpen, setAccountOpen }: HomeProfileModalProps) {
  const [portalReady, setPortalReady] = useState(false);
  const [offers, setOffers] = useState<Array<{ owner_id?: string }> | null>(null);
  const [offersError, setOffersError] = useState("");
  const router = useRouter();

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    if (!accountOpen || !user) return;
    let active = true;
    setOffers(null);
    setOffersError("");
    fetchActiveOffers().then((items) => {
      if (active) setOffers(items);
    }).catch((error: unknown) => {
      console.error("Failed to load offers", error);
      if (active) setOffersError({
        pt: "Não foi possível carregar as ofertas.",
        en: "Could not load offers.",
        uk: "Не вдалося завантажити оголошення.",
      }[lang]);
    });
    return () => { active = false; };
  }, [accountOpen, user, lang]);

  if (!accountOpen || !portalReady) return null;

  return createPortal(
    <div className="home-profile-modal">
      <AccountModal
        copy={copy}
        user={user}
        offers={user ? offers : []}
        offersError={offersError}
        router={router}
        accountOpen={accountOpen}
        setAccountOpen={setAccountOpen}
        setWishlistOpen={(open) => {
          if (open) router.push(`/exchange/${lang}`);
        }}
        setHeroActive={() => {}}
      />
    </div>,
    document.body,
  );
}
