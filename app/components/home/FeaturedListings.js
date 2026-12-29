import ListingCard from "./ListingCard";
export default function FeaturedListings({ copy, lang, category, locationId, want, categoriesList = [], locationsList = [], visibleListings = [], isTopList, setCategory, setLocationId, handleSearch, proposeExchange }) {
  const selectedCategory = category && category !== "Todas"
    ? categoriesList.find((item) => String(item.id) === String(category))
    : null;
  const categoryName = selectedCategory
    ? copy?.categories?.[selectedCategory.name] || selectedCategory.name
    : null;
  const selectedLocation = locationId && locationId !== "Todas"
    ? locationsList.find((item) => String(item.id) === String(locationId))
    : null;
  const matchesHeading = [
    categoryName && `${categoryName} - ${copy?.matches?.toLocaleLowerCase(lang)}`,
    !categoryName && copy?.matches,
    selectedLocation?.name,
    want?.trim(),
  ].filter(Boolean).join(" - ");

  return (
    <section className="content-section section" id="SelectedListings">
      <div className="section-head section-title">
        <h2 className="featured-title offers-title">{isTopList ? copy?.topOffers : matchesHeading}</h2>
        {/* <button className="text-btn"
          onClick={() => {
            setCategory && setCategory("Todas");
            setLocationId && setLocationId("Todas");
            handleSearch && handleSearch({ category: "Todas", locationId: "Todas", have: "", want: "" });
          }}>
          {copy?.viewAll || "Ver todas →"}
        </button> */}
      </div>
      <div className="listing-grid cards">
        {visibleListings.map((o, i) => (
          <ListingCard key={o.id || i} offer={o} index={i} copy={copy} lang={lang} proposeExchange={proposeExchange} />
        ))}
      </div>
    </section>
  );
}
