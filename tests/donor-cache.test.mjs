import { test } from "node:test";
import assert from "node:assert/strict";
import { DONOR_CACHE_TTL_MS, DONOR_CACHE_KEY, readDonorCache, writeDonorCache, clearDonorCache } from "../src/utils/donorCache.js";
const sample = [{ id: 1, name: "Demo", city: "Test City", bloodGroup: "O+", available: true, donationCount: 1,
  email: "demo@example.com", phone: "123", company: "Demo", lastDonated: "1 month ago", requested: false }];
function setup() {
  const map = new Map();
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: {
    getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), removeItem: k => map.delete(k)
  }});
}
test("cache hit, exact expiry and future timestamps", () => {
  setup();
  writeDonorCache(sample, 100);
  assert.deepEqual(readDonorCache(100), sample);
  assert.deepEqual(readDonorCache(100 + DONOR_CACHE_TTL_MS - 1), sample);
  assert.equal(readDonorCache(100 + DONOR_CACHE_TTL_MS), null);
  assert.equal(readDonorCache(99), null);
});
test("empty results, malformed data and forced retry invalidation", () => {
  setup();
  writeDonorCache([], 100);
  assert.deepEqual(readDonorCache(100), []);
  writeDonorCache(sample, 100);
  clearDonorCache();
  assert.equal(readDonorCache(100), null);
  sessionStorage.setItem(DONOR_CACHE_KEY, "broken");
  assert.equal(readDonorCache(100), null);
  writeDonorCache([{ id: 1 }], 100);
  assert.equal(readDonorCache(100), null);
});
test("blocked storage is a cache miss, not an exception", () => {
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, get() { throw new Error("blocked"); } });
  assert.equal(readDonorCache(), null);
  assert.doesNotThrow(() => writeDonorCache(sample));
  assert.doesNotThrow(() => clearDonorCache());
  setup();
});
