"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import React from "react";
import styles from "./offers.module.css";
import { useOffersCopy } from "./OffersLanguage.client";

export default function PublishButton() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const copy = useOffersCopy();

  const currentUrl = React.useMemo(() => {
    const search = searchParams?.toString();
    return search ? `${pathname}?${search}` : pathname;
  }, [pathname, searchParams]);

  function handleClick(e) {
    e.preventDefault();
    router.push(user ? `/offers/new?returnTo=${encodeURIComponent(currentUrl)}` : "/auth");
  }

  return (
    <button type="button" className={styles.publish} onClick={handleClick}>
      ＋ {copy.offersPublish}
    </button>
  );
}
