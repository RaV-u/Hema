import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(path.join(root, "public/manifest.json"), "utf8"));

test("manifest has a stable identity and install metadata", () => {
  for (const key of ["name", "short_name", "description", "background_color", "theme_color"]) {
    assert.ok(typeof manifest[key] === "string" && manifest[key].trim(), key);
  }
  assert.equal(manifest.id, "/");
  assert.equal(manifest.start_url, "/");
  assert.equal(manifest.scope, "/");
  assert.equal(manifest.display, "standalone");
  assert.deepEqual(manifest.categories, ["health", "medical"]);
});

test("manifest icons exist and specify their actual purpose", () => {
  assert.ok(manifest.icons.length > 0);
  for (const icon of manifest.icons) {
    assert.match(icon.src, /^\/[^/]/);
    assert.ok(existsSync(path.join(root, "public", icon.src.slice(1))), icon.src);
    assert.ok(icon.sizes);
    assert.match(icon.type, /^image\//);
    assert.equal(icon.purpose, "any");
  }
});

test("manifest shortcuts lead to registered application routes", () => {
  const app = readFileSync(path.join(root, "src/App.jsx"), "utf8");
  const routes = [...app.matchAll(/<Route\s+path="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(manifest.shortcuts.map((shortcut) => shortcut.url), ["/donors", "/become-donor"]);
  for (const shortcut of manifest.shortcuts) {
    assert.ok(shortcut.name.trim());
    assert.ok(routes.includes(shortcut.url), shortcut.url);
  }
});
