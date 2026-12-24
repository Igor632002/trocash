"use client"

import React from "react"
import SiteHeader from "./home/SiteHeader"
import SearchPanel from "./home/SearchPanel"
import FeaturedListings from "./home/FeaturedListings"
import MatchesSection from "./home/MatchesSection"
import SiteFooter from "./home/SiteFooter"
import AccountModal from "./home/AccountModal"
import WishlistModal from "./home/WishlistModal"
import NewWishModal from "./home/NewWishModal"
import NewOfferModal from "./home/NewOfferModal"

export default function HomeView(props) {
  const {
    copy,
    LANGUAGES,
    lang,

    setLang,
    languageOpen,
    setLanguageOpen,
    user,
    router,
    offers = [],
    loading,
    notice,
    placeholder,
    category,
    setCategory,
    have,
    setHave,
    want,
    setWant,
    locationId,
    setLocationId,
    searchTab,
    setSearchTab,

    searchOpen,
    setSearchOpen,
    handleSearch,
    visibleListings,
    isTopList,
    searchFilters = {},
    //visibleListings = [],

    addPhotos,
    photos = [],
    removePhoto,
    form,
    setForm,
    addOffer,
    proposeExchange,
    accountOpen,
    setAccountOpen,
    wishlistOpen,
    setWishlistOpen,
    wishlistReturnTo,
    setWishlistReturnTo,
    newWishOpen,
    setNewWishOpen,
    newOfferOpen,
    setNewOfferOpen,
    scrollTo,
    categoriesList = [],
    locationsList = [],
  } = props

  const [heroActive, setHeroActive] = React.useState(null);

  return (
    <main className="site-shell tc-page">
      <SiteHeader
        copy={copy}
        LANGUAGES={LANGUAGES}
        lang={lang}
        setLang={setLang}
        languageOpen={languageOpen}
        setLanguageOpen={setLanguageOpen}
        user={user}
        hideGuestButtons={!user}
        router={router}
        scrollTo={scrollTo}
        setAccountOpen={setAccountOpen}
        setWishlistOpen={setWishlistOpen}
        setWishlistReturnTo={setWishlistReturnTo}
        setNewOfferOpen={setNewOfferOpen}
      />

      <SearchPanel
        copy={copy}
        searchTab={searchTab}
        setSearchTab={setSearchTab}
        heroActive={heroActive}
        setHeroActive={setHeroActive}
        user={user}
        router={router}
        setNewOfferOpen={setNewOfferOpen}
        category={category}
        setCategory={setCategory}
        categoriesList={categoriesList}
        visibleListings={visibleListings}
        locationsList={locationsList}
        have={have}
        want={want}
        setWant={setWant}
        locationId={locationId}
        setLocationId={setLocationId}
        searchOpen={searchOpen}
        setSearchOpen={setSearchOpen}
        handleSearch={handleSearch}
      />

      <FeaturedListings
        copy={copy}
        lang={lang}
        category={searchFilters.category}
        locationId={searchFilters.locationId}
        want={searchFilters.want}
        categoriesList={categoriesList}
        locationsList={locationsList}
        visibleListings={visibleListings}
        isTopList={isTopList}
        setCategory={setCategory}
        setLocationId={setLocationId}
        handleSearch={handleSearch}
        proposeExchange={proposeExchange}
      />

      {/* <MatchesSection
        copy={copy}
        visibleListings={visibleListings}
        setCategory={setCategory}
        handleSearch={handleSearch}
        proposeExchange={proposeExchange}
        loading={loading}
        notice={notice}
      /> */}

      <SiteFooter copy={copy} lang={lang} />

      <AccountModal
        copy={copy}
        user={user}
        offers={offers}
        router={router}
        accountOpen={accountOpen}
        setAccountOpen={setAccountOpen}
        setWishlistOpen={setWishlistOpen}
        setWishlistReturnTo={setWishlistReturnTo}
        setHeroActive={setHeroActive}
      />

      <WishlistModal
        copy={copy}
        user={user}
        wishlistOpen={wishlistOpen}
        setWishlistOpen={setWishlistOpen}
        setAccountOpen={setAccountOpen}
        wishlistReturnTo={wishlistReturnTo}
        setWishlistReturnTo={setWishlistReturnTo}
        setNewWishOpen={setNewWishOpen}
        setNewOfferOpen={setNewOfferOpen}
        setHeroActive={setHeroActive}
      />

      <NewWishModal
        copy={copy}
        user={user}
        newWishOpen={newWishOpen}
        setNewWishOpen={setNewWishOpen}
        setWishlistOpen={setWishlistOpen}
        setHeroActive={setHeroActive}
      />

      <NewOfferModal
        copy={copy}
        newOfferOpen={newOfferOpen}
        setNewOfferOpen={setNewOfferOpen}
        setWishlistOpen={setWishlistOpen}
        setHeroActive={setHeroActive}
        onBack={() => { setWishlistOpen(true); setNewOfferOpen(false); setHeroActive(null); }}
        onClose={() => { setNewOfferOpen(false); setHeroActive(null); }}
        showBackButton={true}
        addOffer={addOffer}
        category={category}
        setCategory={setCategory}
        categoriesList={categoriesList}
        locationsList={locationsList}
        form={form}
        setForm={setForm}
        photos={photos}
        addPhotos={addPhotos}
        removePhoto={removePhoto}
        loading={loading}
        notice={notice}
      />

    </main>
  )
}
