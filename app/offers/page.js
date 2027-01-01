import React from "react";
import { supabase } from "@/lib/supabase";
import { redirect } from "next/navigation";
import OfferActions from "./OfferActions.client";
import demoListings from "@/lib/data/demoListings";
import OwnerOffers from "./OwnerOffers.client";
import PublishButton from "./PublishButton.client";
import OffersNav from "./OffersNav.client";
import { getServerAuthSession } from "@/lib/auth/cookie-server";
import { LogoMark, Wordmark } from "@/components/LogoMark";
import { OffersImage, OffersLanguage, OffersOfferLink, OffersText } from "./OffersLanguage.client";
import styles from "./offers.module.css";

function Logo({ compact = false }) {
  return (
    <div className={styles.brand} aria-label="troCASH">
      <LogoMark size={compact ? 54 : 92} />
      <Wordmark compact />
    </div>
  );
}
export default async function OffersPage(props) {
  const spRaw = props?.searchParams;
  const sp = spRaw && typeof spRaw.then === "function" ? await spRaw : spRaw;
  let owner = null;

  if (typeof sp === "string") {
    owner = new URLSearchParams(sp).get("owner") ?? null;
  } else {
    owner = sp?.owner ?? null;
  }
  const session = await getServerAuthSession();

  // If owner query present, render owner view (client component will handle auth)
  if (owner) {
    if (!session?.id) {
      return redirect('/auth');
    }

    if (session.id !== owner) {
      return (
        <OffersLanguage><main className={styles.page}>
          <header className={styles.header}>
            <a className={styles.brandLink} href="/">
              <Logo />
            </a>
            <OffersNav />
            <div className={styles.headerActions}>
              <PublishButton />
            </div>
          </header>
          <div className={styles.content}>
            <h1><OffersText textKey="offersUnauthorized" /></h1>
          </div>
        </main></OffersLanguage>
      );
    }

    return (
      <OffersLanguage><main className={styles.page}>
        <header className={styles.header}>
          <a className={styles.brandLink} href="/">
            <Logo />
          </a>
          <OffersNav />
          <div className={styles.headerActions}>
            {/* <a className="nav-btn" href="/offers">Ofertas</a> */}
            <PublishButton />
          </div>
        </header>

        <OwnerOffers ownerId={owner} />

        <footer className={styles.footer}>
          <div>
            <Logo compact />
            <p><OffersText textKey="offersFooterDescription" /></p>
            <small><OffersText textKey="offersFooterValues" /></small>
          </div>
          <div><b><OffersText textKey="offersHelp" /></b><a href="/"><OffersText textKey="offersAbout" /></a><a href="/"><OffersText textKey="navHow" /></a></div>
        </footer>
        <div className={styles.copyright}>© 2026 troCASH · Algarve, Portugal</div>
      </main></OffersLanguage>
    );
  }

  // If no owner query (public /offers), require server-side session and redirect unauthenticated users
  if (!owner && !session?.id) {
    return redirect('/auth');
  }

  try {
    const q = owner
      ? supabase.from("offers").select("*").eq("owner_id", owner).order("created_at", { ascending: false })
      : supabase.from("offers").select("*").eq("status", "active").order("created_at", { ascending: false });
    const { data: offers = [], error } = await q;
    if (error) throw error;

    return (
      <OffersLanguage><main className={styles.page}>
        <header className={styles.header}>
          <a className={styles.brandLink} href="/">
            <Logo />
          </a>
          <OffersNav />
          <div className={styles.headerActions}>
            <a className={styles.currentLink} href="/offers"><OffersText textKey="offersHeading" /></a>
            <PublishButton />
          </div>
        </header>

        <section className={styles.content}>
          <div>
            <h1 className={styles.heading}><OffersText textKey={owner ? "accountOffersLabel" : "offersHeading"} /></h1>

            {offers.length === 0 ? (<p><OffersText textKey="offersEmpty" /></p>) :
            (
              <ul className={styles.list}>
                {offers.map(o => {
                  const img =
                    o.image_url ||
                    (o.photo_urls && o.photo_urls[0]) ||
                    demoListings[(o.id || "").toString().length % demoListings.length].image;

                  return (
                    <li key={o.id} className={styles.offer}>
                      <div className={styles.image}>
                        <OffersImage src={img} title={o.title} hasOfferImage={Boolean(o.image_url || o.photo_urls?.[0])} />
                      </div>
                      <div className={styles.offerDetails}>
                        <OffersOfferLink className={styles.offerTitle} id={o.id}>
                          <strong>{o.title || <><OffersText textKey="offersItem" /> {o.id}</>}</strong>
                        </OffersOfferLink>
                        <div className={styles.meta}>{o.area} · {o.wish}</div>
                        <div>
                          <OfferActions id={o.id} />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        <footer className={styles.footer}>
          <div>
            <Logo compact />
            <p><OffersText textKey="offersFooterDescription" /></p>
            <small><OffersText textKey="offersFooterValues" /></small>
          </div>
          <div><b><OffersText textKey="offersHelp" /></b><a href="/"><OffersText textKey="offersAbout" /></a><a href="/"><OffersText textKey="navHow" /></a></div>
        </footer>
        <div className={styles.copyright}>© 2026 troCASH · Algarve, Portugal</div>
      </main></OffersLanguage>
    );
  } catch (err) {
    console.error("Offers fetch error", err);
    return (
      <OffersLanguage><main className="site-shell tc-page" style={{ padding: 20 }}>
        <h1><OffersText textKey="offersHeading" /></h1>
        <p><OffersText textKey="offersLoadError" /></p>
      </main></OffersLanguage>
    );
  }
}