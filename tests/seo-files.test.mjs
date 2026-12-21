// Regression test: public/robots.txt and public/sitemap.xml must exist and use the
// canonical production origin declared in index.html, listing every public route.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => path.join(root, rel);

const routes = ["/", "/donors", "/become-donor", "/how-it-works", "/about"];

function canonicalOrigin() {
  const html = readFileSync(read("index.html"), "utf8");
  const m = html.match(/<link\s+rel="canonical"\s+href="(https?:\/\/[^/"]+)\/?"/);
  assert.ok(m, "index.html has no canonical link");
  return m[1];
}

test("social previews include image descriptions and the default locale", () => {
  const html = readFileSync(read("index.html"), "utf8");
  assert.match(html, /<meta\s+property="og:locale"\s+content="en_US"/);
  for (const name of ['property="og:image:alt"', 'name="twitter:image:alt"']) {
    assert.match(html, new RegExp(`<meta\\s+${name}\\s+content="[^"\\s][^"]*"`));
  }
});

test("public/robots.txt allows crawlers and points to the sitemap on the canonical origin", () => {
  assert.ok(existsSync(read("public/robots.txt")), "public/robots.txt is missing");
  const robots = readFileSync(read("public/robots.txt"), "utf8");
  assert.match(robots, /^User-agent:\s*\*/m);
  assert.match(robots, /^Allow:\s*\/\s*$/m);
  assert.ok(
    robots.includes(`Sitemap: ${canonicalOrigin()}/sitemap.xml`),
    "robots.txt Sitemap directive does not use the canonical origin"
  );
});

test("index.html includes resource hints for the donor data origin", () => {
  const html = readFileSync(read("index.html"), "utf8");
  const context = readFileSync(read("src/context/DonorContext.jsx"), "utf8");
  const source = context.match(/fetch\("(https?:\/\/[^/"]+)\//)?.[1];
  assert.ok(source, "DonorContext has no donor data origin");
  assert.ok(html.includes(`<link rel="dns-prefetch" href="${source}"`));
  assert.ok(html.includes(`<link rel="preconnect" href="${source}" crossorigin`));
});

test("public/sitemap.xml lists every public route on the canonical origin", () => {
  assert.ok(existsSync(read("public/sitemap.xml")), "public/sitemap.xml is missing");
  const xml = readFileSync(read("public/sitemap.xml"), "utf8");
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const origin = canonicalOrigin();
  const expected = routes.map((r) => `${origin}${r === "/" ? "/" : r}`);
  assert.deepEqual(locs, expected, "sitemap <loc> entries do not match the canonical routes");
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
  assert.equal(entries.length, expected.length);
  for (const [, entry] of entries) {
    const values = [...entry.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)];
    assert.equal(values.length, 1, "each sitemap URL needs one lastmod date");
    const date = values[0][1];
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    const parsed = new Date(`${date}T00:00:00Z`);
    assert.ok(Number.isFinite(parsed.getTime()), `invalid lastmod date: ${date}`);
    assert.equal(parsed.toISOString().slice(0, 10), date);
  }
});

test("Inter loads without a render-blocking stylesheet and has a no-script fallback", () => {
  const html = readFileSync(read("index.html"), "utf8");
  const fontUrl = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap";
  assert.ok(html.includes(`<link rel="preload" as="style" href="${fontUrl}"`));
  assert.ok(html.includes(`<link rel="stylesheet" href="${fontUrl}" media="print" onload="this.media='all'"`));
  const fallback = html.match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1];
  assert.ok(fallback?.includes(`<link rel="stylesheet" href="${fontUrl}"`));
  const activeHead = html.replace(/<noscript>[\s\S]*?<\/noscript>/g, "");
  const fontLinks = [...activeHead.matchAll(/<link\b[^>]*fonts\.googleapis\.com\/css2[^>]*>/g)].map(([link]) => link);
  assert.equal(fontLinks.length, 2);
  assert.ok(fontLinks.every((link) => link.includes('rel="preload"') || link.includes('media="print"')));
});
