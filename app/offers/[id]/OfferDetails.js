import InterestedButton from "@/app/offers/InterestedButton.client";
import ChatButton from "@/app/offers/ChatButton.client";
import PageControls from "@/app/components/PageControls.client";
import { copy as UI_COPY } from "@/lib/uiResources";
import { getOfferImageAlt } from "@/lib/offerImageAlt";


export default function OfferDetails({ offer, requestedLanguage }) {
    const categoryId = offer.category?.id ?? offer.category_id;
    const categorySlug = offer.category?.slug;
    const language = ["pt", "en", "uk"].includes(requestedLanguage) ? requestedLanguage : "pt";
    const ui = UI_COPY[language] || UI_COPY.pt;
    const offerImage = offer.image_url || offer.photo_urls?.[0] || offer.image;
    const returnToExchange = categorySlug
        ? `/exchange/${language}/${encodeURIComponent(categorySlug)}`
        : categoryId
        ? `/exchange/${language}?categoryId=${encodeURIComponent(categoryId)}`
        : `/exchange/${language}`;
    const categoryName = offer.category?.name;
    const translatedCategory = categoryName ? ui.categories?.[categoryName] || categoryName : "";
    const status = offer.status === "active"
        ? ui.statusActiveLabel
        : offer.status === "paused" ? ui.statusPausedLabel : offer.status || "—";

    return (

        <div className="offer-page" style={{ display: "flex", justifyContent: "center", width: "", padding: "20px" }}>
            <article className="offer-card card" style={{ border: "1px solid #ccc", width: "450px", padding: "20px" }}>
                <PageControls backHref={returnToExchange} />
                <img
                    src={offerImage || '/placeholder.png'}
                    alt={offerImage ? getOfferImageAlt(offer.title, ui) : ""}
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                />

                <div className="card-body">
                    <h1>{offer.title}</h1>
                    <p className="meta">
                        {translatedCategory} · {offer.location?.name || offer.profiles?.area || offer.area}
                    </p>

                    <p><strong>{ui.descriptionLabel}:</strong> {offer.description || offer.details || '—'}</p>
                    <p><strong>{ui.wishLabelShort}:</strong> {offer.wish || '—'}</p>
                    {offer.notes && <p><strong>{ui.notesLabel}:</strong> {offer.notes}</p>}

                    <p><strong>{ui.statusLabel}:</strong> {status}</p>

                    <p><strong>{ui.emailLabel}:</strong> {ui.hiddenLabel}</p>
                    {/* {offer.profiles?.display_name && offer.profiles.display_name !== "Анонім" && (
                        <InterestedButton offerId={offer.id} />
                    )} */}


                    {offer.status === "active" && offer.profiles?.display_name && offer.profiles.display_name !== "Анонім" && (
                        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                            <InterestedButton offerId={offer.id} lang={language} />

                            <ChatButton
                                offerId={offer.id}
                                ownerId={offer.owner_id}
                                lang={language}
                            />
                        </div>
                    )}


                    <p><strong>{ui.privateOwnerDataLabel}:</strong> {offer.profiles?.display_name || ui.anonymousLabel}</p>
                    <p><strong>{ui.createdLabel}:</strong> {offer.created_at ? new Date(offer.created_at).toLocaleString(language === "uk" ? "uk-UA" : language === "en" ? "en-GB" : "pt-PT") : '—'}</p>
                </div>
            </article>
        </div>
    );
}


{/* {offer.profiles?.email && offer.profiles?.display_name && offer.profiles.display_name !== 'Анонім' ? (
                        <>
                            <p><strong>Email:</strong> <a href={`mailto:${offer.profiles.email}`}>{offer.profiles.email}</a></p>
                            <InterestedButton offerId={offer.id} />
                        </>
                    ) : (
                        <p><strong>Email:</strong> Oculto</p>
                    )} */}