// Regression test: vercel.json must route every non-file path to the SPA
// shell (so React Router routes like /donors resolve with HTTP 200 on direct
// navigation) and give hashed Vite assets immutable caching, with sensible
// cache/security headers for robots.txt and sitemap.xml.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const configPath = path.join(root, "vercel.json");

function loadConfig() {
  assert.ok(existsSync(configPath), "vercel.json is missing");
  const raw = readFileSync(configPath, "utf8");
  let config;
  assert.doesNotThrow(() => {
    config = JSON.parse(raw);
  }, "vercel.json must be valid JSON");
  assert.equal(typeof config, "object");
  assert.ok(config !== null && !Array.isArray(config), "vercel.json must be a JSON object");
  return config;
}

function headerValue(block, name) {
  const entry = (block.headers || []).find(
    (h) => typeof h.key === "string" && h.key.toLowerCase() === name.toLowerCase()
  );
  return entry && entry.value;
}

function headerBlock(config, source) {
  assert.ok(Array.isArray(config.headers), "vercel.json must define a headers array");
  return config.headers.find((block) => block && block.source === source);
}

test("vercel.json is valid JSON with an SPA rewrite to /index.html", () => {
  const config = loadConfig();
  assert.ok(Array.isArray(config.rewrites), "vercel.json must define a rewrites array");
  const spaRewrite = config.rewrites.find(
    (rule) => rule && rule.destination === "/index.html"
  );
  assert.ok(spaRewrite, "vercel.json must rewrite to /index.html");
  assert.ok(
    ["/(.*)", "/:path*", "/.*"].includes(spaRewrite.source) ||
      (typeof spaRewrite.source === "string" && spaRewrite.source.startsWith("/")),
    `SPA rewrite source must be a catch-all path, got ${spaRewrite.source}`
  );
});

test("/assets/(.*) sets immutable Cache-Control", () => {
  const config = loadConfig();
  const block = headerBlock(config, "/assets/(.*)");
  assert.ok(block, "vercel.json must define headers for /assets/(.*)");
  assert.equal(
    headerValue(block, "Cache-Control"),
    "public, max-age=31536000, immutable"
  );
});

test("robots.txt and sitemap.xml have cache and security headers", () => {
  const config = loadConfig();
  for (const source of ["/robots.txt", "/sitemap.xml"]) {
    const block = headerBlock(config, source);
    assert.ok(block, `vercel.json must define headers for ${source}`);
    const cacheControl = headerValue(block, "Cache-Control");
    assert.ok(cacheControl, `${source} must set Cache-Control`);
    assert.match(cacheControl, /\bpublic\b/, `${source} Cache-Control must be public`);
    assert.match(cacheControl, /\bmax-age=\d+/, `${source} Cache-Control must set max-age`);
    assert.ok(
      !cacheControl.includes("immutable"),
      `${source} must not be immutable-cached`
    );
    assert.equal(
      headerValue(block, "X-Content-Type-Options"),
      "nosniff",
      `${source} must set X-Content-Type-Options: nosniff`
    );
  }
});

test("all routes use baseline security headers", () => {
  const block = headerBlock(loadConfig(), "/(.*)");
  assert.ok(block);
  assert.equal(headerValue(block, "X-Content-Type-Options"), "nosniff");
  assert.equal(headerValue(block, "X-Frame-Options"), "DENY");
  assert.equal(headerValue(block, "Referrer-Policy"), "strict-origin-when-cross-origin");
});

test("security.txt is served as plain text", () => {
  const block = headerBlock(loadConfig(), "/.well-known/security.txt");
  assert.ok(block);
  assert.equal(headerValue(block, "Content-Type"), "text/plain; charset=utf-8");
});

test("Vercel canonicalizes trailing-slash URLs", () => {
  assert.equal(loadConfig().trailingSlash, false);
});
