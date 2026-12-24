const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

function createWishesDal(rows, { canUpdate = true, updateError = null } = {}) {
  const uploaded = [];
  const removed = [];
  const supabase = {
    auth: { getSession: async () => ({ data: { session: { user: { id: "owner" } } } }) },
    storage: {
      from(bucket) {
        assert.equal(bucket, "photos");
        return {
          async upload(path) { uploaded.push(path); return { error: null }; },
          getPublicUrl(path) { return { data: { publicUrl: `https://example.test/${path}` } }; },
          async remove(paths) { removed.push(...paths); return { error: null }; },
        };
      },
    },
    from(table) {
      assert.equal(table, "wishes");
      const filters = [];
      let updates;
      const query = {
        select() { return this; },
        update(values) { updates = values; return this; },
        eq(field, value) { filters.push((row) => row[field] === value); return this; },
        neq(field, value) { filters.push((row) => row[field] !== value); return this; },
        async order() {
          return { data: rows.filter((row) => filters.every((filter) => filter(row))), error: null };
        },
        async maybeSingle() {
          if (updateError) return { data: null, error: updateError };
          const row = canUpdate && rows.find((item) => filters.every((filter) => filter(item)));
          if (!row) return { data: null, error: null };
          Object.assign(row, updates);
          return { data: { ...row }, error: null };
        },
      };
      return query;
    },
  };
  const source = fs.readFileSync(path.join(__dirname, "..", "lib", "dal", "wishes.js"), "utf8")
    .replace('import { supabase } from "@/lib/supabase";', "")
    .replaceAll("export async function ", "async function ");
  const context = { supabase, console, crypto: { randomUUID: () => "image-id" }, module: { exports: {} } };
  vm.runInNewContext(`${source}\nmodule.exports = { fetchWishesByOwner, deleteWish, updateWish };`, context);
  return { ...context.module.exports, uploaded, removed };
}

test("deleted wishes stay absent when the owner reloads the list", async () => {
  const rows = [
    { id: "active", owner_id: "owner", status: "active" },
    { id: "hidden", owner_id: "owner", status: "hidden" },
    { id: "deleted", owner_id: "owner", status: "deleted" },
    { id: "other", owner_id: "another-owner", status: "active" },
  ];
  const dal = createWishesDal(rows);

  assert.deepEqual(Array.from(await dal.fetchWishesByOwner("owner"), (row) => row.id), ["active", "hidden"]);
  await dal.deleteWish("active", "owner");
  assert.equal(rows[0].status, "deleted");
  assert.deepEqual(Array.from(await dal.fetchWishesByOwner("owner"), (row) => row.id), ["hidden"]);
});

test("deletion fails when no owned row was updated", async () => {
  const rows = [{ id: "other", owner_id: "another-owner", status: "active" }];
  const dal = createWishesDal(rows);

  await assert.rejects(dal.deleteWish("other", "owner"), /Wish was not deleted/);
  assert.equal(rows[0].status, "active");

  const denied = createWishesDal([{ id: "own", owner_id: "owner", status: "active" }], { canUpdate: false });
  await assert.rejects(denied.deleteWish("own", "owner"), /Wish was not deleted/);
});

test("deletion propagates database errors", async () => {
  const updateError = new Error("Database unavailable");
  const dal = createWishesDal([], { updateError });

  await assert.rejects(dal.deleteWish("missing", "owner"), updateError);
});

test("editing preserves existing example links, status, and image", async () => {
  const rows = [{
    id: "wish", owner_id: "owner", status: "hidden", title: "Old",
    description: "Old description", example_urls: ["https://example.test/bike"], notes: null, image_url: "https://example.test/old.png",
  }];
  const dal = createWishesDal(rows);

  const result = await dal.updateWish("wish", {
    title: "Bicycle", description: "Mountain bike",
    notes: "Blue", imageFile: null,
  }, "owner");

  assert.equal(result.title, "Bicycle");
  assert.equal(result.description, "Mountain bike");
  assert.deepEqual(result.example_urls, ["https://example.test/bike"]);
  assert.equal(result.notes, "Blue");
  assert.equal(result.image_url, "https://example.test/old.png");
  assert.equal(result.status, "hidden");
  assert.equal("imageFile" in rows[0], false);
  assert.equal(dal.uploaded.length, 0);

  await dal.updateWish("wish", { image_url: null }, "owner");
  assert.equal(rows[0].image_url, null);
});

test("editing uploads a replacement image and cleans it up if saving fails", async () => {
  const rows = [{ id: "wish", owner_id: "owner", status: "active", image_url: "old" }];
  const imageFile = { type: "image/png", size: 12 };
  const dal = createWishesDal(rows);

  await dal.updateWish("wish", { imageFile }, "owner");
  assert.equal(rows[0].image_url, "https://example.test/wishes/owner/image-id.png");
  assert.deepEqual(dal.uploaded, ["wishes/owner/image-id.png"]);
  assert.deepEqual(dal.removed, []);

  const denied = createWishesDal(rows, { canUpdate: false });
  await assert.rejects(denied.updateWish("wish", { imageFile }, "owner"), /Wish was not updated/);
  assert.deepEqual(denied.removed, ["wishes/owner/image-id.png"]);
});

test("editing cannot update another owner's wish", async () => {
  const rows = [{ id: "wish", owner_id: "other", title: "Original" }];
  const dal = createWishesDal(rows);

  await assert.rejects(dal.updateWish("wish", { title: "Changed" }, "owner"), /Wish was not updated/);
  assert.equal(rows[0].title, "Original");
});
