// Unit tests for the DonorContext state transitions: requestDonor, cancelRequest
// and addDonor. DonorProvider is bundled with esbuild (the same approach as
// tests/saved-donors.test.mjs) and rendered with a probe child that reports the
// context value on every render, so React context logic runs without a browser.
// The initial fetch is stubbed to fail, so tests seed donors through addDonor
// with fully controlled availability.
import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { DONOR_CACHE_KEY, DONOR_CACHE_TTL_MS } from "../src/utils/donorCache.js";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const harness = `
import { createElement, useContext, useState } from "react";
import { createRoot } from "react-dom/client";
import { DonorProvider } from "./src/context/DonorContext.jsx";
import { DonorContext } from "./src/context/context.js";

function Probe({ onContext }) {
  const ctx = useContext(DonorContext);
  onContext(ctx);
  return null;
}

export { createElement, useState, createRoot, DonorProvider, DonorContext };
export { Probe };
`;

const { outputFiles } = await build({
  stdin: { contents: harness, resolveDir: root, loader: "js" },
  bundle: true,
  format: "esm",
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "silent",
});

const { createElement, useState, createRoot, DonorProvider, DonorContext, Probe } = await import(
  "data:text/javascript;base64," + Buffer.from(outputFiles[0].text).toString("base64")
);

class FakeNode {
  constructor(nodeType, nodeName, text) {
    this.nodeType = nodeType;
    this.nodeName = nodeName;
    this.tagName = nodeName;
    this.namespaceURI = "http://www.w3.org/1999/xhtml";
    this.childNodes = [];
    this.parentNode = null;
    this.listeners = {};
    this._text = text;
    this.attrs = {};
    this.style = {};
  }
  get ownerDocument() {
    return fakeDocument;
  }
  get document() {
    return fakeDocument;
  }
  get isConnected() {
    return true;
  }
  get textContent() {
    if (this.nodeType === 3) return this._text;
    return this.childNodes.map((c) => c.textContent).join("");
  }
  set textContent(v) {
    this.childNodes = [];
    if (v !== "") this.appendChild(new FakeNode(3, "#text", String(v)));
  }
  appendChild(child) {
    if (child.parentNode) child.parentNode.removeChild(child);
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }
  removeChild(child) {
    this.childNodes = this.childNodes.filter((c) => c !== child);
    child.parentNode = null;
    return child;
  }
  addEventListener() {}
  removeEventListener() {}
  setAttribute() {}
  removeAttribute() {}
}
const htmlRoot = new FakeNode(1, "HTML");
const fakeDocument = {
  nodeType: 9,
  activeElement: null,
  defaultView: null,
  documentElement: htmlRoot,
  createElement: (t) => new FakeNode(1, t.toUpperCase()),
  createElementNS: (ns, t) => new FakeNode(1, t.toUpperCase()),
  createTextNode: (t) => new FakeNode(3, "#text", String(t)),
  addEventListener() {},
  removeEventListener() {},
};
fakeDocument.defaultView = globalThis;
globalThis.HTMLIFrameElement = class {};
globalThis.document = fakeDocument;

const makeStorage = () => {
  const data = new Map();
  return {
    getItem(k) { return data.has(k) ? data.get(k) : null; },
    setItem(k, v) { data.set(k, String(v)); },
    removeItem(k) { data.delete(k); },
    clear() { data.clear(); },
  };
};

globalThis.window = globalThis;
globalThis.document = fakeDocument;
Object.defineProperty(globalThis, "navigator", { value: { userAgent: "node" }, configurable: true, writable: true });
globalThis.matchMedia = () => ({ matches: true });
globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 0);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
globalThis.fetch = async () => { throw new TypeError("Failed to fetch"); };
globalThis.localStorage = makeStorage();
globalThis.sessionStorage = makeStorage();

const flushTasks = () => new Promise((resolve) => setTimeout(resolve, 25));
const tick = () => new Promise((resolve) => setTimeout(resolve, 2));

// Mounts a fresh DonorProvider; the probe reports the context value into
// `ctx` on every render.
async function mount() {
  const ctx = { current: null };
  const container = new FakeNode(1, "DIV");
  const reactRoot = createRoot(container);
  reactRoot.render(
    createElement(DonorProvider, null, createElement(Probe, { onContext: (v) => { ctx.current = v; } })),
  );
  await flushTasks();
  const helpers = {
    ctx,
    donors: () => ctx.current.donors,
    requestDonor: (id) => ctx.current.requestDonor(id),
    cancelRequest: (id) => ctx.current.cancelRequest(id),
    addDonor: (data) => ctx.current.addDonor(data),
    async addDonors(...specs) {
      for (const spec of specs) {
        this.addDonor(spec);
        await tick(); // Date.now()-based ids must not collide
      }
      await flushTasks();
    },
    unmount: () => reactRoot.unmount(),
  };
  return helpers;
}

const available = { name: "Asha Verma", email: "asha@example.com", city: "Pune", phone: "+91 90000 00000", bloodGroup: "O+", availability: "available" };
const unavailable = { name: "Bora Ito", email: "bora@example.com", city: "Osaka", phone: "+81 90000 00000", bloodGroup: "AB-", availability: "unavailable" };

test("addDonor prepends a new donor with the expected fields", async () => {
  const app = await mount();
  await app.addDonors({ ...available, name: "  Asha Verma  ", phone: "  +91 90000 00000  " });

  const donors = app.donors();
  assert.equal(donors.length, 1);
  const donor = donors[0];
  assert.equal(donor.name, "Asha Verma", "name is trimmed");
  assert.equal(donor.email, "asha@example.com");
  assert.equal(donor.city, "Pune");
  assert.equal(donor.phone, "+91 90000 00000", "phone is trimmed");
  assert.equal(donor.company, "Community Volunteer");
  assert.equal(donor.bloodGroup, "O+");
  assert.equal(donor.available, true, "availability maps from the form value");
  assert.equal(donor.requested, false);
  assert.equal(donor.donationCount, 0);
  assert.equal(donor.lastDonated, "New donor");
  assert.equal(donor.isNew, true, "newly registered donor is flagged isNew");
  app.unmount();
});

test("requestDonor marks an available donor as requested", async () => {
  const app = await mount();
  await app.addDonors(available);
  const id = app.donors()[0].id;

  app.requestDonor(id);
  await flushTasks();
  assert.equal(app.donors().find((d) => d.id === id).requested, true);
  app.unmount();
});

test("requestDonor ignores an unavailable donor and an already-requested one", async () => {
  const app = await mount();
  await app.addDonors(available, unavailable);
  // addDonor prepends, so the newest (unavailable) donor is first.
  const [unavailId, availId] = app.donors().map((d) => d.id);

  app.requestDonor(unavailId);
  await flushTasks();
  assert.equal(app.donors().find((d) => d.id === unavailId).requested, false, "unavailable donor stays unrequested");

  app.requestDonor(availId);
  await flushTasks();
  assert.equal(app.donors().find((d) => d.id === availId).requested, true);

  app.requestDonor(availId);
  await flushTasks();
  assert.equal(app.donors().find((d) => d.id === availId).requested, true, "duplicate request is a no-op");
  app.unmount();
});

test("cancelRequest reverts requested to false only when currently requested", async () => {
  const app = await mount();
  await app.addDonors(available, unavailable);
  const [unavailId, availId] = app.donors().map((d) => d.id);

  app.requestDonor(availId);
  await flushTasks();
  app.cancelRequest(availId);
  await flushTasks();
  assert.equal(app.donors().find((d) => d.id === availId).requested, false);

  app.cancelRequest(unavailId);
  await flushTasks();
  assert.equal(app.donors().find((d) => d.id === unavailId).requested, false, "cancelling an unrequested donor stays false");
  app.unmount();
});

test("a failing initial fetch leaves the provider usable for seeded donors", async () => {
  const app = await mount();
  assert.equal(app.donors().length, 0, "no donors after a network failure");
  await app.addDonors(available);
  assert.equal(app.donors().length, 1);
  assert.equal(app.ctx.current.loading, false);
  app.unmount();
});

// A response shaped like the jsonplaceholder payload the provider maps.
const apiUsers = [
  { id: 1, name: "Leanne Graham", email: "leanne@example.com", phone: "1-770", address: { city: "Gwenborough" }, company: { name: "Romaguera-Crona" } },
];

test("a non-ok response becomes an error instead of a parse failure", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: false, status: 500, json: async () => { throw new Error("body should not be parsed"); } });
  const app = await mount();
  assert.equal(app.donors().length, 0);
  assert.equal(app.ctx.current.loading, false);
  assert.ok(app.ctx.current.error instanceof Error);
  assert.equal(app.ctx.current.error.message, "Failed to fetch donors (HTTP 500)");
  app.unmount();
  globalThis.fetch = originalFetch;
});

test("retryFetch reloads donors after a failed fetch", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: false, status: 503, json: async () => [] });
  const app = await mount();
  assert.equal(app.ctx.current.error.message, "Failed to fetch donors (HTTP 503)");

  globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => apiUsers });
  app.ctx.current.retryFetch();
  await flushTasks();

  assert.equal(app.ctx.current.error, null, "error clears when the retry starts");
  assert.equal(app.ctx.current.loading, false);
  assert.equal(app.donors().length, 1);
  assert.equal(app.donors()[0].name, "Leanne Graham");
  app.unmount();
  sessionStorage.clear();
  globalThis.fetch = originalFetch;
});

test("a fresh demo cache skips fetch; retry bypasses cache and expired data falls back to the network", async () => {
  const originalFetch = globalThis.fetch;
  let app;
  try {
    const previous = { id: 99, name: "Cached", city: "Demo", phone: "0", email: "cached@example.com",
      company: "Demo", bloodGroup: "O+", available: true, requested: false, donationCount: 1, lastDonated: "1 month ago" };
    sessionStorage.setItem(DONOR_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), donors: [previous] }));
    let calls = 0;
    globalThis.fetch = async () => { calls++; return { ok: true, status: 200, json: async () => apiUsers }; };
    app = await mount();
    assert.equal(calls, 0);
    assert.equal(app.ctx.current.loading, false);
    assert.equal(app.donors()[0].name, "Cached");
    app.ctx.current.retryFetch();
    await flushTasks();
    assert.equal(calls, 1);
    assert.equal(app.donors()[0].name, "Leanne Graham");
    app.unmount();
    app = null;
    sessionStorage.setItem(DONOR_CACHE_KEY, JSON.stringify({ savedAt: Date.now() - DONOR_CACHE_TTL_MS, donors: [previous] }));
    app = await mount();
    assert.equal(calls, 2);
    assert.equal(app.donors()[0].name, "Leanne Graham");
  } finally {
    app?.unmount();
    sessionStorage.clear();
    globalThis.fetch = originalFetch;
  }
});
