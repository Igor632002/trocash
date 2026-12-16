"use client";

import React, { useEffect, useState } from "react";
import { insertWish } from "@/lib/dal/wishes";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

function emptyForm() {
  return {
    title: "",
    description: "",
    exampleUrlsText: "",
    notes: "",
  };
}

function parseExampleUrls(text) {
  return String(text || "")
    .split(/\r?\n|,/) 
    .map((value) => value.trim())
    .filter(Boolean);
}

export default function NewWishModal({
  copy,
  user,
  newWishOpen,
  setNewWishOpen,
  setWishlistOpen,
  setHeroActive,
}) {
  const [form, setForm] = useState(emptyForm());
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(emptyForm());
    setImageFile(null);
    setError("");
  }, [newWishOpen]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);

  if (!newWishOpen) return null;

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageFile(null);
      setError(copy?.wishImageInvalid || "Escolha uma imagem JPEG, PNG, WebP, GIF ou AVIF.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageFile(null);
      setError(copy?.wishImageTooLarge || "A imagem deve ter no máximo 5 MB.");
      return;
    }

    setError("");
    setImageFile(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!user?.id) {
      setError(copy?.wishCreateAuthRequired || "É preciso iniciar sessão para criar um desejo.");
      return;
    }

    if (!form.title.trim()) {
      setError(copy?.wishCreateTitleRequired || "Indique o título do desejo.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await insertWish(
        {
          title: form.title.trim(),
          description: form.description.trim() || null,
          example_urls: parseExampleUrls(form.exampleUrlsText),
          notes: form.notes.trim() || null,
          imageFile,
        },
        user.id
      );

      setNewWishOpen(false);
      setWishlistOpen(true);
      setHeroActive(null);
    } catch (err) {
      console.error("Failed to create wish", err);
      setError(err?.message || copy?.wishCreateFailed || "Não foi possível criar o desejo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel modal-backdrop" onClick={() => { setNewWishOpen(false); setHeroActive(null); }}>
      <aside className="drawer modal" onClick={(event) => event.stopPropagation()}>
        <div className="drawer-head">
          <h2>{copy?.newWishTitle || "Criar desejo"}</h2>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button className="close modal-close" onClick={() => { setNewWishOpen(false); setWishlistOpen(true); setHeroActive(null); }}>
              ←
            </button>
            <button className="close modal-close" onClick={() => { setNewWishOpen(false); setHeroActive(null); }}>
              ×
            </button>
          </div>
        </div>

        <p style={{ color: "#7b8494" }}>
          {copy?.newWishDescription || "Descreva o que quer encontrar através de uma troca."}
        </p>

        {error && (
          <div style={{ margin: "10px 0 14px", padding: "10px 12px", borderRadius: 8, background: "#f8d7da", color: "#721c24" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10, marginTop: 12 }}>
          <div className="field">
            <label style={{ display: "block", marginBottom: 6 }}>{copy?.wishTitleLabel || "Título do desejo"}</label>
            <input
              style={{ width: "100%" }}
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              placeholder={copy?.wishTitlePlaceholder || "Ex.: bicicleta, tapete, portátil..."}
              required
            />
          </div>

          <div className="field">
            <label style={{ display: "block", marginBottom: 6 }}>{copy?.descriptionLabel || "Descrição"}</label>
            <textarea
              style={{ width: "100%" }}
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              placeholder={copy?.wishDescriptionPlaceholder || "O que procura exatamente e em que estado..."}
            />
          </div>

          <div className="field">
            <label style={{ display: "block", marginBottom: 6 }}>{copy?.wishImageLabel || "Imagem de exemplo (opcional)"}</label>
            <input
              id="wish-image"
              type="file"
              accept={ALLOWED_IMAGE_TYPES.join(",")}
              onChange={handleImageChange}
              hidden
            />
            <label htmlFor="wish-image" className="gold-btn" style={{ display: "inline-block", cursor: "pointer", padding: "6px 12px" }}>
              {copy?.wishImageAddButton || "Adicionar imagem"}
            </label>
            {imagePreview && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
                <img
                  src={imagePreview}
                  alt={form.title || copy?.wishImageLabel || "Imagem de exemplo"}
                  style={{ width: 88, height: 72, borderRadius: 8, objectFit: "cover" }}
                />
                <button type="button" className="ghost-btn" onClick={() => setImageFile(null)}>
                  {copy?.wishImageRemoveButton || "Remover imagem"}
                </button>
              </div>
            )}
          </div>

          <div className="field">
            <label style={{ display: "block", marginBottom: 6 }}>{copy?.wishExamplesLabel || "Exemplos de ligações"}</label>
            <textarea
              style={{ width: "100%" }}
              value={form.exampleUrlsText}
              onChange={(event) => setForm((current) => ({ ...current, exampleUrlsText: event.target.value }))}
              placeholder={copy?.wishExamplesPlaceholder || "Um URL por linha ou separado por vírgulas"}
            />
          </div>

          <div className="field">
            <label style={{ display: "block", marginBottom: 6 }}>{copy?.notesLabel || "Notas"}</label>
            <textarea
              style={{ width: "100%" }}
              value={form.notes}
              onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
              placeholder={copy?.wishNotesPlaceholder || "Preferências adicionais, orçamento, condições..."}
            />
          </div>

          <button className="gold-btn large" style={{ width: "100%", marginTop: 8 }} disabled={loading}>
            {loading ? (copy?.saving || "A guardar…") : (copy?.createWishButton || "Criar desejo")}
          </button>
        </form>
      </aside>
    </div>
  );
}
