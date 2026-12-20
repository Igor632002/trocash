"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { copy as UI_COPY } from "@/lib/uiResources";
import styles from "./offers.module.css";

const L = UI_COPY.pt;

export default function OfferActions({ id, onDone }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function doAction(action) {
    if (action === "delete" && !confirm(L.deleteConfirmation || "Видалити цю пропозицію?")) return;
    setLoading(true);

    try {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await fetch(`/api/offers/${id}/${action}`, {
        method: "POST",
        headers,
        credentials: "include",
      });
      if (!res.ok) throw new Error(await res.text());
      if (typeof onDone === "function") onDone();
      else router.refresh();
    } catch (e) {
      alert((L.noResults || "Помилка") + ": " + e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.offerActions}>
      <div className={styles.actionRow}>
        <a href={`/offers/${id}/edit`}>{L.editButton}</a>
        <button onClick={() => doAction("done")} disabled={loading}>{L.doneButton}</button>
        <button onClick={() => doAction("hide")} disabled={loading}>{L.hideButton}</button>
      </div>
      <div className={styles.actionRow}>
        <button onClick={() => doAction("active")} disabled={loading}>{L.showButton}</button>
        <button onClick={() => doAction("delete")} disabled={loading}>{L.deleteButton}</button>
      </div>
    </div>
  );
}