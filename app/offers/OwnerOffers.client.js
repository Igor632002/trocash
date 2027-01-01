"use client";
import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import OfferActions from "./OfferActions.client";
import demoListings from "@/lib/data/demoListings";
import { useRouter } from "next/navigation";
import styles from "./offers.module.css";
import { useOffersCopy } from "./OffersLanguage.client";
import { getOfferImageAlt } from "@/lib/offerImageAlt";

export default function OwnerOffers({ ownerId }) {
  const L = useOffersCopy();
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

  if (loading) return <div className={styles.content}>{L.offerLoading}</div>;
  if (!user) return null;
  if (user.id !== ownerId) return (
    <div className={styles.content}>
      <h1>{L.offersUnauthorized}</h1>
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
                    ? L.hiddenLabel
                    : o.status === "done"
                      ? L.offersCompleted
                      : null;

                  return (
                    <li key={o.id}>
                      <article className={styles.offer}>
                        <div
                          className={styles.image}
                          style={{
                            filter: isHidden ? "grayscale(40%) brightness(60%)" : undefined,
                            opacity: isHidden ? 0.6 : 1,
                          }}
                        >
                          <img src={img} alt={o.image_url || o.photo_urls?.[0] ? getOfferImageAlt(o.title, L) : ""} />
                        </div>

                        <div className={styles.offerDetails}>
                          <h3 className={styles.offerTitle}>{o.title || `${L.offersItem} ${o.id}`}</h3>
                          {statusLabel && (
                            <div className={styles.status}>
                              {statusLabel}
                            </div>
                          )}
                          <small className={styles.meta}>{o.area} · {o.wish}</small>
                          <div className={styles.description}>
                            <span>{L.descriptionLabel}: </span>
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