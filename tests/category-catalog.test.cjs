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
      parser: relativePath.endsWith(".tsx")
        ? { syntax: "typescript", tsx: true }
        : { syntax: "ecmascript", jsx: true },
      transform: { react: { runtime: "automatic" } },
    },
    module: { type: "commonjs" },
  });
  const module = { exports: {} };
  vm.runInNewContext(code, {
    module,
    exports: module.exports,
    require(id) {
      if (id === "react/jsx-runtime") return require(id);
      if (id in dependencies) return dependencies[id];
      throw new Error(`Unexpected dependency: ${id}`);
    },
  });
  return module.exports;
}

function loadCatalog() {
  const icon = () => null;
  const { CategoryCard } = loadModule("components/CategoryCard.tsx", {
    "next/link": ({ children, ...props }) => React.createElement("a", props, children),
    "./Icons": {
      ArrowRight: icon, CarIcon: icon, DiamondIcon: icon, HomeIcon: icon, ShirtIcon: icon,
    },
  });
  return loadModule("components/CategoryCatalog.tsx", {
    "@/components/CategoryCard": { CategoryCard },
    "@/components/CategoryNav": { CategoryNav: () => null },
  }).CategoryCatalog;
}

test("server catalog renders active category images and localized alt text", async () => {
  const { HOME_PAGE_CONTENT } = loadModule("lib/uiResources.js");
  const CategoryCatalog = loadCatalog();
  const categoriesList = [
    { slug: "personal" },
    { slug: "car" },
    { slug: "unknown" },
  ];
  const prefixes = {
    pt: "Troca de objetos em Portugal",
    en: "Exchange items in Portugal",
    uk: "Обмін речей в Португалії",
  };

  for (const [lang, prefix] of Object.entries(prefixes)) {
    const content = HOME_PAGE_CONTENT[lang];
    const html = renderToStaticMarkup(CategoryCatalog({ content, lang, categoriesList }));
    for (const slug of ["personal", "car"]) {
      const category = content.categories.find(({ kind }) => kind === slug);
      assert.ok(html.includes(`href="/exchange/${lang}/${slug}"`));
      assert.ok(html.includes(`src="${category.image}"`));
      assert.ok(html.includes(`alt="${prefix} - ${category.title}"`));
    }
    assert.equal((html.match(/<img\b/g) || []).length, 2);
    assert.doesNotMatch(html, new RegExp(`/exchange/${lang}/realestate`));
  }
});
