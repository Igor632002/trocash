"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { useOffers } from "@/lib/hooks/useOffers";
import AccountModal from "@/app/components/home/AccountModal";
import WishlistModal from "@/app/components/home/WishlistModal";
import NewWishModal from "@/app/components/home/NewWishModal";

export default function ProfilePageClient({ copy, sessionUser, returnTo = "/offers" }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const activeUser = user || sessionUser || null;
  const { offers } = useOffers({ user: activeUser, copy });
  const [accountOpen, setAccountOpen] = useState(true);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [wishlistReturnTo, setWishlistReturnTo] = useState(null);
  const [newWishOpen, setNewWishOpen] = useState(false);
  const navigating = useRef(false);

  useEffect(() => {
    if (!authLoading && !activeUser) {
      router.replace("/auth");
    }
  }, [authLoading, activeUser, router]);

  useEffect(() => {
    if (!accountOpen && !wishlistOpen && !newWishOpen && !navigating.current) {
      router.push(returnTo);
    }
  }, [accountOpen, wishlistOpen, newWishOpen, router, returnTo]);

  if (authLoading || !activeUser) {
    return <main className="site-shell tc-page" style={{ padding: 20 }}>Carregando...</main>;
  }

  return (
    <main className="site-shell tc-page home-profile-modal">
      <AccountModal
        copy={copy}
        user={activeUser}
        offers={offers}
        router={{ push: (href) => { navigating.current = true; router.push(href); } }}
        accountOpen={accountOpen}
        setAccountOpen={setAccountOpen}
        setWishlistOpen={setWishlistOpen}
        setWishlistReturnTo={setWishlistReturnTo}
        setHeroActive={() => {}}
      />
      <WishlistModal
        copy={copy}
        user={activeUser}
        wishlistOpen={wishlistOpen}
        setWishlistOpen={setWishlistOpen}
        setAccountOpen={setAccountOpen}
        wishlistReturnTo={wishlistReturnTo}
        setWishlistReturnTo={setWishlistReturnTo}
        setNewWishOpen={setNewWishOpen}
        setHeroActive={() => {}}
      />
      <NewWishModal
        copy={copy}
        user={activeUser}
        newWishOpen={newWishOpen}
        setNewWishOpen={setNewWishOpen}
        setWishlistOpen={setWishlistOpen}
        setHeroActive={() => {}}
      />
    </main>
  );
}
