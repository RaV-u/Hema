import { test } from "node:test";
import assert from "node:assert/strict";
import { applyThemeColor } from "../src/utils/themeColor.js";

test("theme color follows both theme transitions", () => {
  const meta = { setAttribute(name, value) { this[name] = value; } };
  const doc = { querySelector(selector) {
    assert.equal(selector, 'meta[name="theme-color"]');
    return meta;
  } };
  applyThemeColor(true, doc);
  assert.equal(meta.content, "#0C0C0C");
  applyThemeColor(false, doc);
  assert.equal(meta.content, "#E11D48");
});

test("no document or no theme meta is safe", () => {
  assert.doesNotThrow(() => applyThemeColor(true));
  assert.doesNotThrow(() => applyThemeColor(false, { querySelector: () => null }));
});
