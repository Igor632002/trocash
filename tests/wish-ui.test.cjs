const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const swc = require("next/dist/build/swc");

function loadComponent(name, react = React) {
  const source = fs.readFileSync(path.join(__dirname, "..", "app", "components", "home", `${name}.js`), "utf8");
  const { code } = swc.transformSync(source, {
    jsc: { parser: { syntax: "ecmascript", jsx: true }, transform: { react: { runtime: "automatic" } } },
    module: { type: "commonjs" },
  });
  const module = { exports: {} };
  vm.runInNewContext(code, {
    module,
    exports: module.exports,
    require(id) {
      if (id === "react") return react;
      if (id === "react/jsx-runtime") return require(id);
      if (id === "@/lib/dal/wishes") return {};
      throw new Error(`Unexpected dependency: ${id}`);
    },
  });
  return module.exports.default;
}

test("wish creation and editing forms do not offer example links", () => {
  const NewWishModal = loadComponent("NewWishModal");
  for (const wishToEdit of [null, { title: "Bicycle", example_urls: ["https://example.test/old"] }]) {
    const html = renderToStaticMarkup(React.createElement(NewWishModal, {
      newWishOpen: true,
      wishToEdit,
      copy: { wishExamplesLabel: "Example links", wishExamplesPlaceholder: "Enter a link" },
    }));
    assert.doesNotMatch(html, /Example links|Enter a link|example\.test\/old/);
    assert.equal((html.match(/<textarea/g) || []).length, 2);
  }
});

test("saved example links are not rendered in the wish list", () => {
  const wishes = [{ id: "wish", title: "Bicycle", status: "active", example_urls: ["https://example.test/old"] }];
  const react = {
    ...React,
    useState(initial) { return [Array.isArray(initial) ? wishes : initial, () => {}]; },
    useEffect() {},
    useMemo(callback) { return callback(); },
  };
  const WishlistModal = loadComponent("WishlistModal", react);
  const html = renderToStaticMarkup(React.createElement(WishlistModal, { wishlistOpen: true }));
  assert.match(html, /Bicycle/);
  assert.doesNotMatch(html, /example\.test\/old|<a\b/);
});
