const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function createOffersDal(rows) {
  const supabase = {
    from(table) {
      assert.equal(table, "offers");
      const filters = [];
      return {
        select() { return this; },
        eq(field, value) { filters.push((row) => row[field] === value); return this; },
        limit() { return this; },
        async maybeSingle() {
          return { data: rows.find((row) => filters.every((filter) => filter(row))) ?? null, error: null };
        },
      };
    },
  };
  const source = fs.readFileSync(path.join(__dirname, "..", "lib", "dal", "offers.js"), "utf8")
    .replace('import { supabase } from "@/lib/supabase";', "")
    .replace('import { uploadPhotosAndGetUrls } from "@/lib/dal/storage";', "")
    .replaceAll("export async function ", "async function ");
  const context = { supabase, console, module: { exports: {} } };
  vm.runInNewContext(`${source}\nmodule.exports = { fetchOfferById };`, context);
  return context.module.exports;
}

test("public offer lookup only returns active offers", async () => {
  const dal = createOffersDal([
    { id: "active", owner_id: "owner", status: "active" },
    { id: "paused", owner_id: "owner", status: "paused" },
  ]);

  assert.equal((await dal.fetchOfferById("active")).id, "active");
  assert.equal(await dal.fetchOfferById("paused"), null);
  assert.equal(await dal.fetchOfferById("missing"), null);
});

test("owner lookup can retrieve paused offers but not another owner's offer", async () => {
  const dal = createOffersDal([{ id: "paused", owner_id: "owner", status: "paused" }]);

  assert.equal((await dal.fetchOfferById("paused", { ownerId: "owner" })).status, "paused");
  assert.equal(await dal.fetchOfferById("paused", { ownerId: "other" }), null);
});
