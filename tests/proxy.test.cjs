const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const swc = require("next/dist/build/swc");
const { unstable_doesMiddlewareMatch } = require("next/experimental/testing/server");

const source = fs.readFileSync(path.join(__dirname, "..", "proxy.js"), "utf8");
const { code } = swc.transformSync(source, {
  jsc: { parser: { syntax: "ecmascript" } },
  module: { type: "commonjs" },
});
const moduleUnderTest = { exports: {} };
vm.runInNewContext(code, {
  module: moduleUnderTest,
  exports: moduleUnderTest.exports,
  require,
});
const { config } = moduleUnderTest.exports;

test("proxy excludes the Bing verification file without excluding other routes", () => {
  const matches = (url) => unstable_doesMiddlewareMatch({ config, nextConfig: {}, url });
  assert.equal(matches("/BingSiteAuth.xml"), false);
  assert.equal(matches("/BingSiteAuth.xml?test=1"), false);
  assert.equal(matches("/BingSiteAuth.xml-extra"), true);
  assert.equal(matches("/"), true);
});
