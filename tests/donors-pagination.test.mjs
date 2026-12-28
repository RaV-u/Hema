import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { donorBatch, nextDonorBatch, DONOR_BATCH_SIZE } from "../src/utils/donorPagination.js";

const donors = Array.from({ length: 31 }, (_, i) => i + 1);
test("starts at 12, expands in batches and never invents entries", () => {
  let state = { filterKey: "all", limit: DONOR_BATCH_SIZE };
  assert.deepEqual(donorBatch(donors, state, "all"), { items: donors.slice(0, 12), remaining: 19 });
  state = nextDonorBatch(state, "all");
  assert.deepEqual(donorBatch(donors, state, "all"), { items: donors.slice(0, 24), remaining: 7 });
  state = nextDonorBatch(state, "all");
  assert.deepEqual(donorBatch(donors, state, "all"), { items: donors, remaining: 0 });
});
test("a changed filter or sort immediately uses the initial batch", () => {
  const old = { filterKey: "all", limit: 36 };
  assert.equal(donorBatch(donors, old, "new-sort").items.length, 12);
  assert.deepEqual(nextDonorBatch(old, "new-sort"), { filterKey: "new-sort", limit: 24 });
  assert.deepEqual(donorBatch([], old, "new-filter"), { items: [], remaining: 0 });
});
test("page wires all filters and sorting into the batch, with a native button", () => {
  const page = readFileSync(new URL("../src/pages/DonorsPage.jsx", import.meta.url), "utf8");
  assert.match(page, /JSON.stringify\(\[selectedGroup, cityQuery, showAvailOnly, showRequestedOnly, showSavedOnly, includeCompatible, sortBy\]\)/);
  assert.match(page, /batch\.items\.map/);
  assert.match(page, /batch\.remaining > 0/);
  assert.match(page, /Show More Donors/);
  assert.match(page, /setPagination\(\{ filterKey, limit: DONOR_BATCH_SIZE \}\)/);
});
