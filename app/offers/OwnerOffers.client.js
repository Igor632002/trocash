"use client";
import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import OfferActions from "./OfferActions.client";
import demoListings from "@/lib/data/demoListings";
import { useRouter } from "next/navigation";
import { copy as UI_COPY } from "@/lib/uiResources";
import styles from "./offers.module.css";
const L = UI_COPY.pt;

export default function OwnerOffers({ ownerId }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let mounted = true;
    async function loadOffers() {
      if (!ownerId) return;
      const { data } = await supabase.auth.getSession();
      const sessUser = data?.session?.user ?? null;

      if (!mounted) return;
      if (!sessUser) {
        router.push("/auth");
        return;
      }
      if (sessUser.id !== ownerId) {
        setOffers([]);
        setLoading(false);
        return;
      }

      setUser(sessUser);
      setLoading(true);
      const { data: rows = [], error } = await supabase
        .from("offers")
        .select("*")
        .eq("owner_id", ownerId)
        .order("created_at", { ascending: false });

      if (error) console.error(error);
      if (mounted) {
        setOffers(rows || []);
        setLoading(false);
      }
    }

    loadOffers();
    return () => { mounted = false; };
  }, [ownerId, router]);

  if (loading) return <div className={styles.content}>Carregando...</div>;
  if (!user) return null;
  if (user.id !== ownerId) return (
    <div className={styles.content}>
      <h1>Não autorizado</h1>
    </div>
  );

  return (
    <>
      <section className={styles.content}>
        <div>
          <h1 className={styles.heading}>{L.ownerOffersHeading}</h1>

          <section>
            {offers.length === 0 ? (
              <p>{L.noResults}</p>
            ) : (

              <ul className={styles.list}>
                {offers.map(o => {
                  const img =
                    o.image_url ||
                    (o.photo_urls && o.photo_urls[0]) ||
                    demoListings[(o.id || "").toString().length % demoListings.length].image;

                  const isHidden = o.status && o.status !== "active";
                  const statusLabel = o.status === "paused"
                    ? "Oculta"
                    : o.status === "done"
                      ? "Concluída"
                      : null;

                  return (
                    <li key={o.id}>
                      <article className={styles.offer}>
                        <div
                          className={styles.image}
                          style={{
                            backgroundImage: `url(${img})`,
                            filter: isHidden ? "grayscale(40%) brightness(60%)" : undefined,
                            opacity: isHidden ? 0.6 : 1,
                          }}
                        >
                        </div>

                        <div className={styles.offerDetails}>
                          <h3 className={styles.offerTitle}>{o.title || `Oferta ${o.id}`}</h3>
                          {statusLabel && (
                            <div className={styles.status}>
                              {statusLabel}
                            </div>
                          )}
                          <small className={styles.meta}>{o.area} · {o.wish}</small>
                          <div className={styles.description}>
                            <span>{L.descriptionLabel || 'Descrição'}: </span>
                            <b>{(o.description || o.details || '').split('\n')[0] || o.wish || '—'}</b>
                          </div>

                          <OfferActions id={o.id} onDone={async () => {
                            setLoading(true);
                            const { data: rows = [], error } = await supabase
                              .from("offers")
                              .select("*")
                              .eq("owner_id", ownerId)
                              .order("created_at", { ascending: false });
                            if (error) console.error(error);
                            setOffers(rows || []);
                            setLoading(false);
                          }} />
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </section>
    </>
  );
}