const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const swc = require("next/dist/build/swc");

function loadModule(relativePath, dependencies = {}) {
  const source = fs.readFileSync(path.join(__dirname, "..", relativePath), "utf8");
  const { code } = swc.transformSync(source, {
    jsc: {
      parser: { syntax: "ecmascript", jsx: true },
      transform: { react: { runtime: "automatic" } },
    },
    module: { type: "commonjs" },
  });
  const module = { exports: {} };
  vm.runInNewContext(code, {
    module,
    exports: module.exports,
    require(id) {
      if (id in dependencies) return dependencies[id];
      if (id === "react" || id === "react/jsx-runtime") return require(id);
      throw new Error(`Unexpected dependency: ${id}`);
    },
  });
  return module.exports;
}

const demoListings = [{ id: "demo", image: "/demo.png" }];
const uiResources = loadModule("lib/uiResources.js");
const offerImageAlt = loadModule("lib/offerImageAlt.js", { "./uiResources": uiResources });
const helpers = loadModule("lib/uiHelpers.js", {
  "./data/demoListings": { __esModule: true, default: demoListings },
});
const offers = [
  { id: "a", title: "Bicycle", description: "City bike", category_id: 1, image_url: "/bike.png" },
  { id: "b", title: "Guitar", category_id: 2, image_url: "/guitar.png" },
];
const categories = [
  { id: 1, slug: "car", name: "Transport" },
  { id: 2, slug: "music", name: "Music" },
];

test("initial listings match top, category, search, and all views", () => {
  const view = (options = {}) => helpers.getInitialExchangeView({
    offers, topOffers: [offers[1]], categories, ...options,
  });
  assert.equal(view().visibleListings[0].title, "Guitar");
  assert.equal(view().isTopList, true);
  assert.equal(view({ categorySlug: "car" }).visibleListings[0].title, "Bicycle");
  assert.equal(view({ searchParams: { q: "guitar" } }).visibleListings[0].title, "Guitar");
  assert.equal(view({ categorySlug: "car", searchParams: { q: "guitar" } }).visibleListings.length, 0);
  assert.equal(view({ searchParams: { view: "all" } }).visibleListings.length, 2);
  assert.equal(view({ searchParams: { categoryId: "2" } }).visibleListings[0].title, "Guitar");
});

test("server-rendered exchange includes filtered offers and crawlable links", () => {
  const ListingCard = loadModule("app/components/home/ListingCard.js", {
    "@/lib/offerImageAlt": offerImageAlt,
  }).default;
  const FeaturedListings = loadModule("app/components/home/FeaturedListings.js", {
    "./ListingCard": { __esModule: true, default: ListingCard },
  }).default;
  const { useOffers } = loadModule("lib/hooks/useOffers.js", {
    "@/lib/dal": {},
    "@/lib/dal/offers": {},
    "@/lib/uiHelpers": helpers,
    "@/lib/domain/offers": {},
  });
  const { useCategories } = loadModule("lib/hooks/useCategories.js", { "@/lib/dal": {} });
  const { useLocations } = loadModule("lib/hooks/useLocations.js", { "@/lib/dal": {} });
  const ExchangePage = loadModule("app/exchange/ExchangePage.client.js", {
    "next/navigation": { useRouter: () => ({}) },
    "../components/HomeView": { __esModule: true, default: (props) => React.createElement(FeaturedListings, {
      ...props, category: props.searchFilters.category,
    }) },
    "@/lib/uiResources": uiResources,
    "@/lib/uiHelpers": helpers,
    "@/lib/hooks/useAuth": { useAuth: () => ({ user: null }) },
    "@/lib/hooks/useOffers": { useOffers },
    "@/lib/hooks/useCategories": { useCategories },
    "@/lib/hooks/useLocations": { useLocations },
  }).default;
  const html = renderToStaticMarkup(React.createElement(ExchangePage, {
    initialLang: "en",
    initialCategorySlug: "car",
    initialData: { offers, topOffers: [offers[1]], categories, locations: [], searchParams: {} },
  }));
  assert.match(html, /Bicycle/);
  assert.doesNotMatch(html, /Guitar/);
  assert.match(html, /href="\/offers\/a\?lang=en"/);
  assert.match(html, /alt="I will exchange Bicycle in Portugal"/);
});

test("offer photos use localized descriptions and ignore placeholder images", () => {
  const ListingCard = loadModule("app/components/home/ListingCard.js", {
    "@/lib/offerImageAlt": offerImageAlt,
  }).default;
  for (const [lang, expected] of Object.entries({
    pt: "Troco Bicicleta em Portugal",
    en: "I will exchange Bicicleta in Portugal",
    uk: "Обміняю Bicicleta в Португалії",
  })) {
    const render = (offer) => renderToStaticMarkup(React.createElement(ListingCard, {
      offer, index: 0, copy: uiResources.copy[lang], lang,
    }));
    assert.ok(render({ id: "a", title: "Bicicleta", image: "/bike.png", image_url: "/bike.png" }).includes(`alt="${expected}"`));
    assert.ok(render({ id: "a", title: "Bicicleta", image: "/bike.png", photo_urls: ["/bike.png"] }).includes(`alt="${expected}"`));
    assert.match(render({ id: "a", title: "Bicicleta", image: "/placeholder.png" }), /alt=""/);
  }
  assert.equal(offerImageAlt.getOfferImageAlt("  ", uiResources.copy.uk), "Оголошення про обмін у Португалії");
});

test("offer details describe database images in the selected language", () => {
  const OfferDetails = loadModule("app/offers/[id]/OfferDetails.js", {
    "@/app/offers/InterestedButton.client": { __esModule: true, default: () => null },
    "@/app/offers/ChatButton.client": { __esModule: true, default: () => null },
    "@/app/components/PageControls.client": { __esModule: true, default: () => null },
    "@/lib/uiResources": uiResources,
    "@/lib/offerImageAlt": offerImageAlt,
  }).default;
  const render = (offer) => renderToStaticMarkup(React.createElement(OfferDetails, {
    offer, requestedLanguage: "uk",
  }));
  assert.match(render({ title: "Велосипед", photo_urls: ["/bike.png"] }), /alt="Обміняю Велосипед в Португалії"/);
  assert.match(render({ title: "Велосипед" }), /alt=""/);
});

test("the public offers page renders database photos with alt text", async () => {
  const language = loadModule("app/offers/OffersLanguage.client.js", {
    "@/lib/uiResources": uiResources,
    "@/lib/offerImageAlt": offerImageAlt,
  });
  const emptyComponent = { __esModule: true, default: () => null };
  const page = loadModule("app/offers/page.js", {
    "@/lib/supabase": { supabase: { from: () => ({
      select() { return this; },
      eq() { return this; },
      async order() { return { data: [offers[0], { id: "c", title: "Chair" }], error: null }; },
    }) } },
    "next/navigation": { redirect: () => null },
    "./OfferActions.client": emptyComponent,
    "@/lib/data/demoListings": { __esModule: true, default: demoListings },
    "./OwnerOffers.client": emptyComponent,
    "./PublishButton.client": emptyComponent,
    "./OffersNav.client": emptyComponent,
    "@/lib/auth/cookie-server": { getServerAuthSession: async () => ({ id: "user" }) },
    "@/components/LogoMark": { LogoMark: () => null, Wordmark: () => null },
    "./OffersLanguage.client": language,
    "./offers.module.css": { __esModule: true, default: {} },
  }).default;
  const html = renderToStaticMarkup(await page({ searchParams: {} }));
  assert.match(html, /alt="Troco Bicycle em Portugal"/);
  assert.match(html, /src="\/demo\.png" alt=""/);
  assert.match(html, /href="\/offers\/a\?lang=pt"/);
});

test("offer list images and detail links follow the selected language", () => {
  for (const [lang, expected] of Object.entries({
    en: "I will exchange Bicycle in Portugal",
    uk: "Обміняю Bicycle в Португалії",
  })) {
    const react = {
      ...React,
      useState: () => [lang, () => {}],
      useEffect() {},
    };
    const { OffersLanguage, OffersImage, OffersOfferLink } = loadModule("app/offers/OffersLanguage.client.js", {
      react,
      "@/lib/uiResources": uiResources,
      "@/lib/offerImageAlt": offerImageAlt,
    });
    const html = renderToStaticMarkup(React.createElement(OffersLanguage, null,
      React.createElement(OffersImage, { src: "/bike.png", title: "Bicycle", hasOfferImage: true }),
      React.createElement(OffersOfferLink, { id: "a" }, "Bicycle"),
    ));
    assert.ok(html.includes(`alt="${expected}"`));
    assert.ok(html.includes(`href="/offers/a?lang=${lang}"`));
  }
});

test("demo listings do not create crawlable links to nonexistent offers", () => {
  const ListingCard = loadModule("app/components/home/ListingCard.js", {
    "@/lib/offerImageAlt": offerImageAlt,
  }).default;
  const html = renderToStaticMarkup(React.createElement(ListingCard, {
    offer: { id: "demo-1", title: "Example" }, index: 0, copy: {},
  }));
  assert.doesNotMatch(html, /href="\/offers\/demo-1/);
});

test("server only sends public listing fields to the client", async () => {
  const Server = loadModule("app/exchange/ExchangePage.server.js", {
    "./ExchangePage.client": { __esModule: true, default: () => null },
    "@/lib/dal/offers": {
      fetchActiveOffers: async () => [{ ...offers[0], profiles: { email: "private@example.test" }, notes: "private" }],
      fetchTopOffers: async () => [offers[1]],
    },
    "@/lib/dal/categories": { fetchCategories: async () => categories },
    "@/lib/dal/locality": { fetchLocations: async () => [] },
  }).default;
  const element = await Server({ searchParams: Promise.resolve({ q: "bike" }) });
  assert.equal(element.props.initialData.offers[0].title, "Bicycle");
  assert.equal(element.props.initialData.offers[0].profiles, undefined);
  assert.equal(element.props.initialData.offers[0].notes, undefined);
  assert.equal(element.props.initialData.searchParams.q, "bike");
});
