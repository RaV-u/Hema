import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("presentational components export memoized versions", () => {
  for (const name of ["StatsBar", "EmergencyBanner", "Footer"]) {
    const source = readFileSync(new URL(`../src/components/${name}.jsx`, import.meta.url), "utf8");
    assert.ok(source.includes(`export default React.memo(${name});`), name);
  }
});
test("metrics are memoized where they are actually computed", () => {
  const source = readFileSync(new URL("../src/pages/HomePage.jsx", import.meta.url), "utf8");
  assert.match(source, /const \{ available, bloodGroups \} = useMemo\(\(\) => \(\{[\s\S]*?\}\), \[donors\]\)/);
  assert.match(source, /<StatsBar total=\{donors.length\} available=\{available\} bloodGroups=\{bloodGroups\}/);
});
