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
        <main className={styles.page}>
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
            <h1>Não autorizado</h1>
          </div>
        </main>
      );
    }

    return (
      <main className={styles.page}>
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
            <p>Troca de coisas e serviços no Algarve.</p>
            <small>Comunidade · Confiança · Liberdade</small>
          </div>
          <div><b>Ajuda</b><a href="/">Sobre</a><a href="/">Como funciona</a></div>
        </footer>
        <div className={styles.copyright}>© 2026 troCASH · Algarve, Portugal</div>
      </main>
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
      <main className={styles.page}>
        <header className={styles.header}>
          <a className={styles.brandLink} href="/">
            <Logo />
          </a>
          <OffersNav />
          <div className={styles.headerActions}>
            <a className={styles.currentLink} href="/offers">Ofertas</a>
            <PublishButton />
          </div>
        </header>

        <section className={styles.content}>
          <div>
            <h1 className={styles.heading}>{owner ? "Ofertas publicadas" : "Ofertas"}</h1>

            {offers.length === 0 ? (<p>Não há ofertas a mostrar.</p>) : 
            (
              <ul className={styles.list}>
                {offers.map(o => {
                  const img =
                    o.image_url ||
                    (o.photo_urls && o.photo_urls[0]) ||
                    demoListings[(o.id || "").toString().length % demoListings.length].image;

                  return (
                    <li key={o.id} className={styles.offer}>
                      <div className={styles.image} style={{ backgroundImage: `url(${img})` }} />
                      <div className={styles.offerDetails}>
                        <a className={styles.offerTitle} href={`/offers/${o.id}`}>
                          <strong>{o.title || `Oferta ${o.id}`}</strong>
                        </a>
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
            <p>Troca de coisas e serviços no Algarve.</p>
            <small>Comunidade · Confiança · Liberdade</small>
          </div>
          <div><b>Ajuda</b><a href="/">Sobre</a><a href="/">Como funciona</a></div>
        </footer>
        <div className={styles.copyright}>© 2026 troCASH · Algarve, Portugal</div>
      </main>
    );
  } catch (err) {
    console.error("Offers fetch error", err);
    return (
      <main className="site-shell tc-page" style={{ padding: 20 }}>
        <h1>Ofertas</h1>
        <p>Erro ao carregar ofertas. Verifique os logs do servidor.</p>
      </main>
    );
  }
}