"use client";

import React, { useEffect, useState } from "react";
import { insertWish, updateWish } from "@/lib/dal/wishes";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

function emptyForm() {
  return {
    title: "",
    description: "",
    notes: "",
  };
}

export default function NewWishModal({
  copy,
  user,
  newWishOpen,
  setNewWishOpen,
  setWishlistOpen,
  setHeroActive,
  wishToEdit = null,
  onWishSaved = undefined,
}) {
  const [form, setForm] = useState(emptyForm());
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [removeImage, setRemoveImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!newWishOpen) return;
    setForm(wishToEdit ? {
      title: wishToEdit.title || "",
      description: wishToEdit.description || "",
      notes: wishToEdit.notes || "",
    } : emptyForm());
    setImageFile(null);
    setRemoveImage(false);
    setError("");
  }, [newWishOpen, wishToEdit]);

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
    setRemoveImage(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!user?.id) {
      setError(wishToEdit
        ? (copy?.wishEditAuthRequired || "É preciso iniciar sessão para editar desejos.")
        : (copy?.wishCreateAuthRequired || "É preciso iniciar sessão para criar um desejo."));
      return;
    }

    if (!form.title.trim()) {
      setError(copy?.wishCreateTitleRequired || "Indique o título do desejo.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        notes: form.notes.trim() || null,
        imageFile,
      };
      if (wishToEdit) {
        if (removeImage) payload.image_url = null;
        const updatedWish = await updateWish(wishToEdit.id, payload, user.id);
        onWishSaved?.(updatedWish);
      } else {
        await insertWish(payload, user.id);
      }
      setNewWishOpen(false);
      if (!wishToEdit) setWishlistOpen(true);
      setHeroActive(null);
    } catch (err) {
      console.error(wishToEdit ? "Failed to update wish" : "Failed to create wish", err);
      setError(err?.message || (wishToEdit ? copy?.wishEditFailed : copy?.wishCreateFailed) || "Não foi possível guardar o desejo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel modal-backdrop" onClick={() => { setNewWishOpen(false); setHeroActive(null); }}>
      <aside className="drawer modal" onClick={(event) => event.stopPropagation()}>
        <div className="drawer-head">
          <h2>{wishToEdit ? (copy?.wishEditingLabel || "A editar desejo") : (copy?.newWishTitle || "Criar desejo")}</h2>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button className="close modal-close" onClick={() => { setNewWishOpen(false); if (!wishToEdit) setWishlistOpen(true); setHeroActive(null); }}>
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
            {(imagePreview || (!removeImage && wishToEdit?.image_url)) && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
                <img
                  src={imagePreview || wishToEdit.image_url}
                  alt={form.title.trim() || copy?.wishImageAlt || "Imagem de exemplo do desejo"}
                  style={{ width: 88, height: 72, borderRadius: 8, objectFit: "cover" }}
                />
                <button type="button" className="ghost-btn" onClick={() => { setImageFile(null); setRemoveImage(true); }}>
                  {copy?.wishImageRemoveButton || "Remover imagem"}
                </button>
              </div>
            )}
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
            {loading ? (copy?.saving || "A guardar…") : wishToEdit ? (copy?.saveButton || "Guardar") : (copy?.createWishButton || "Criar desejo")}
          </button>
        </form>
      </aside>
    </div>
  );
}
