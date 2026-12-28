import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("global reduced-motion rules suppress long and repeated CSS animations", () => {
  const css = readFileSync(new URL("../src/index.css", import.meta.url), "utf8");
  const rule = css.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\*,\s*\*::before,\s*\*::after\s*\{([^}]+)\}/)?.[1];
  assert.ok(rule, "global reduced-motion rule is missing");
  assert.match(rule, /animation-duration:\s*0\.01ms\s*!important/);
  assert.match(rule, /animation-iteration-count:\s*1\s*!important/);
  assert.match(rule, /transition-duration:\s*0\.01ms\s*!important/);
  assert.match(rule, /scroll-behavior:\s*auto\s*!important/);
});
