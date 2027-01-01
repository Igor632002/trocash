"use client";

import { getOfferImageAlt } from "@/lib/offerImageAlt";

export default function ListingCard({ offer, index, copy, lang = "pt", proposeExchange }) {
  const href = `/offers/${encodeURIComponent(offer.id)}?lang=${encodeURIComponent(lang)}`;
  const isDemo = String(offer.id).startsWith("demo-");

  return (
    <article className="listing-card card offer-card">
      <div className="listing-image offer-image-container">
        <img src={offer.image} alt={offer.image_url || offer.photo_urls?.[0] ? getOfferImageAlt(offer.title, copy) : ""} />
        <span className="offer-badge">{offer.kind === "Serviço" ? "Serviço" : "Troca"}</span>
        <button aria-label={copy?.wishlistAria || "Lista de Desejos"}>♡</button>
      </div>
      <div className="listing-body card-body">
        <small className="offer-location">{offer.area || "Algarve"} · {index + 2} km</small>
        <h3 className="offer-name">{offer.title}</h3>
        <div className="swap-line meta offer-description-box">
          <span className="offer-description-label">{copy?.descriptionLabel || "Descrição"}</span>
          <b className="offer-description">{
            (() => {
              const desc = offer.description || offer.details || "";
              const preview = String(desc).split("\n")[0].trim();
              return preview ? (preview.length > 100 ? preview.slice(0, 100).trim() + "…" : preview) : (copy?.offerDescriptionPlaceholder || offer.wish || "—");
            })()
          }</b>
        </div>

        <div className="swap-line meta offer-description-box">
          <span className="offer-description-label">{copy?.wishLabelShort || copy?.offerWishLabel || "Procura"}</span>
          <b className="offer-description">{offer.wish || copy?.offerWishPlaceholder || "—"}</b>
        </div>
        {isDemo ? (
          <button
            className="mini-btn gold-btn offer-button"
            onClick={() => {
              window.open(href, "_blank", "noopener,noreferrer");
              proposeExchange?.(offer.id);
            }}>
            {copy?.viewOffer || "Ver troca"}
          </button>
        ) : (
          <a
            className="mini-btn gold-btn offer-button"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => proposeExchange?.(offer.id)}>
            {copy?.viewOffer || "Ver troca"}
          </a>
        )}
      </div>
    </article>
  );
}
