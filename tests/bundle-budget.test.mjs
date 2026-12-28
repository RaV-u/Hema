import { test } from "node:test";
import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
import { checkBudget } from "../scripts/check-bundle-size.mjs";

const assets = { "index-abc.js": "hello", "vendor-def.js": "world", "index-abc.css": "body{}", "logo.svg": "<svg/>" };
test("reports raw and gzip sizes, counting only JS in total", () => {
  const result = checkBudget(assets);
  assert.equal(result.rows.length, 3);
  const entry = result.rows.find(row => row.name === "index-abc.js");
  assert.equal(entry.raw, 5);
  assert.equal(entry.gzip, gzipSync("hello").length);
  assert.equal(result.total, gzipSync("hello").length + gzipSync("world").length);
  assert.deepEqual(result.errors, []);
});
test("checks each limit separately and accepts exact boundaries", () => {
  const { total } = checkBudget(assets);
  const entry = gzipSync("hello").length;
  assert.deepEqual(checkBudget(assets, { entry, total }).errors, []);
  assert.match(checkBudget(assets, { entry: entry - 1, total }).errors[0], /Entry JS gzip/);
  assert.match(checkBudget(assets, { entry, total: total - 1 }).errors[0], /Total JS gzip/);
});
test("rejects missing entry or invalid budgets", () => {
  assert.throws(() => checkBudget({}), /exactly one/);
  assert.throws(() => checkBudget(assets, { entry: 0, total: 1 }), /Invalid entry/);
});
