import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
test("fallback is self-contained and labels emergency numbers by region", () => {
  const html = read("public/offline.html");
  assert.match(html, /India: 112.*108/);
  assert.match(html, /European Union: 112/);
  assert.match(html, /United States: 911/);
  assert.match(html, /local emergency services immediately/);
  assert.match(html, /location\.reload\(\)/);
  assert.doesNotMatch(html, /<(?:script|link|img)\b[^>]+(?:src|href)=/i);
  assert.match(read("vite.config.js"), /['"]\/offline\.html['"]/);
});
async function navigate(hits, online) {
  const handlers = {};
  const checked = [];
  const version = "test";
  const network = new Response("network");
  runInNewContext(read("public/sw.js"), {
    self: { importScripts() {}, hemaShell: { version, files: ["/index.html", "/offline.html"] },
      addEventListener: (name, handler) => { handlers[name] = handler; }, location: { origin: "https://example.test" } },
    caches: { match: async (path, options) => {
      assert.equal(options.cacheName, "hema-shell-test");
      checked.push(path);
      return hits[path];
    }},
    fetch: async () => { if (online) return network; throw Error("offline"); },
    URL, Response
  });
  let response;
  handlers.fetch({ request: { method: "GET", url: "https://example.test/donors", mode: "navigate" },
    respondWith: value => { response = value; } });
  return { response: await response, checked };
}
test("navigation prefers network, then cached shell, then offline page", async () => {
  const shell = new Response("shell");
  const fallback = new Response("offline");
  assert.equal(await (await navigate({}, true)).response.text(), "network");
  const cached = await navigate({ "/index.html": shell, "/offline.html": fallback }, false);
  assert.equal(cached.response, shell);
  assert.deepEqual(cached.checked, ["/index.html"]);
  const offline = await navigate({ "/offline.html": fallback }, false);
  assert.equal(offline.response, fallback);
  assert.deepEqual(offline.checked, ["/index.html", "/offline.html"]);
  assert.equal((await navigate({}, false)).response.status, 503);
});
