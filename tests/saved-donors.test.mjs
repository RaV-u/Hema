// Regression test: the Save/Bookmark donor toggle and the "Saved" filter.
// Bundles DonorsPage (which uses DonorProvider via useDonors) with esbuild and
// renders it into a minimal fake DOM. fetch, localStorage and sessionStorage are
// replaced with controllable stubs, so persistence across "reloads" and
// restricted-storage behaviour can be exercised directly.
import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const harness = `
import { createElement, useContext } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { DonorProvider } from "./src/context/DonorContext.jsx";
import { DonorContext } from "./src/context/context.js";
import { setToastHandler } from "./src/utils/toast.js";
import DonorsPage from "./src/pages/DonorsPage.jsx";
function Capture({ onContext }) {
  const context = useContext(DonorContext);
  onContext?.(context);
  return createElement(DonorsPage);
}

export { createElement, createRoot, MemoryRouter, DonorProvider, Capture, setToastHandler };
`;

const { outputFiles } = await build({
  stdin: { contents: harness, resolveDir: root, loader: "js" },
  bundle: true,
  format: "esm",
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "silent",
});
const { createElement, createRoot, MemoryRouter, DonorProvider, Capture, setToastHandler } = await import(
  "data:text/javascript;base64," + Buffer.from(outputFiles[0].text).toString("base64")
);

// ---- minimal fake DOM -------------------------------------------------------
class FakeNode {
  constructor(nodeType, nodeName, text) {
    this.nodeType = nodeType;
    this.nodeName = nodeName;
    this.childNodes = [];
    this.parentNode = null;
    this.listeners = {};
    this._text = text;
    this.attrs = {};
    this.style = {};
  }
  get nodeValue() {
    return this._text;
  }
  set nodeValue(v) {
    this._text = String(v);
  }
  get textContent() {
    if (this.nodeType === 3) return this._text;
    return this.childNodes.map((c) => c.textContent).join("");
  }
  set textContent(v) {
    this.childNodes = [];
    if (v !== "") this.appendChild(new FakeNode(3, "#text", String(v)));
  }
  get options() {
    const out = [];
    walk(this, (n) => { if (n !== this && n.nodeName === "OPTION") out.push(n); });
    return out;
  }
  get firstChild() {
    return this.childNodes[0] ?? null;
  }
  get ownerDocument() {
    return fakeDocument;
  }
  get document() {
    return fakeDocument;
  }
  get HTMLIFrameElement() {
    return globalThis.HTMLIFrameElement;
  }
  get isConnected() {
    return true;
  }
  appendChild(child) {
    if (child.parentNode) child.parentNode.removeChild(child);
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }
  insertBefore(child, ref) {
    if (child.parentNode) child.parentNode.removeChild(child);
    child.parentNode = this;
    const i = this.childNodes.indexOf(ref);
    if (i < 0) this.childNodes.push(child);
    else this.childNodes.splice(i, 0, child);
    return child;
  }
  removeChild(child) {
    this.childNodes = this.childNodes.filter((c) => c !== child);
    child.parentNode = null;
    return child;
  }
  setAttribute(k, v) {
    this.attrs[k] = String(v);
  }
  removeAttribute(k) {
    delete this.attrs[k];
  }
  addEventListener(type, fn) {
    (this.listeners[type] ??= []).push(fn);
  }
  removeEventListener() {}
}
const fakeDocument = {
  nodeType: 9,
  activeElement: null,
  defaultView: null,
  createElement: (t) => new FakeNode(1, t.toUpperCase()),
  createElementNS: (ns, t) => new FakeNode(1, t.toUpperCase()),
  createTextNode: (t) => new FakeNode(3, "#text", String(t)),
  addEventListener() {},
  removeEventListener() {},
};
fakeDocument.defaultView = globalThis;

// Bubbling click dispatch through the fake tree (React listens on the root container).
function click(el) {
  const ev = {
    type: "click",
    target: el,
    bubbles: true,
    stopped: false,
    stopPropagation() { this.stopped = true; },
    preventDefault() {},
  };
  let n = el;
  while (n && !ev.stopped) {
    for (const fn of n.listeners.click ?? []) fn(ev);
    n = n.parentNode;
  }
}

function walk(node, fn) {
  fn(node);
  for (const c of node.childNodes) walk(c, fn);
}
function findAll(container, pred) {
  const out = [];
  walk(container, (n) => { if (n.nodeType === 1 && pred(n)) out.push(n); });
  return out;
}
const classOf = (n) => n.attrs.class ?? "";
const byClass = (container, cls) => findAll(container, (n) => classOf(n).split(/\s+/).includes(cls));
const textOf = (n) => n.textContent.trim();
function findButton(container, pred) {
  return findAll(container, (n) => n.nodeName === "BUTTON" && pred(n))[0] ?? null;
}
const savedToggle = (container) =>
  findButton(container, (b) => classOf(b).includes("toggle-btn") && textOf(b).startsWith("Saved"));
const cardNames = (container) => byClass(container, "donor-name").map(textOf);
function cardFor(container, name) {
  const nameNode = byClass(container, "donor-name").find((n) => textOf(n) === name);
  assert.ok(nameNode, `donor card not found for ${name}`);
  // climb to the enclosing .donor-card
  let n = nameNode;
  while (n && !classOf(n).split(/\s+/).includes("donor-card")) n = n.parentNode;
  assert.ok(n, `no .donor-card ancestor for ${name}`);
  return n;
}
function bookmarkFor(container, name) {
  return findButton(cardFor(container, name), (b) => classOf(b).includes("btn-save-donor"));
}

// ---- controllable environment -----------------------------------------------
function makeStorage(initial = {}, { throws = false } = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem(k) { if (throws) throw new Error("denied"); return data.has(k) ? data.get(k) : null; },
    setItem(k, v) { if (throws) throw new Error("denied"); data.set(k, String(v)); },
    removeItem(k) { data.delete(k); },
    clear() { data.clear(); },
  };
}

const users = [
  { id: 1, name: "Leanne Graham", email: "a@x.test", address: { city: "Gwenborough" }, phone: "1", company: { name: "Acme" } },
  { id: 2, name: "Ervin Howell", email: "b@x.test", address: { city: "Wisokyburgh" }, phone: "2", company: { name: "Beta" } },
  { id: 3, name: "Clementine Bauch", email: "c@x.test", address: { city: "McKenziehaven" }, phone: "3", company: { name: "Gamma" } },
];

globalThis.window = globalThis;
globalThis.HTMLIFrameElement = class {};
globalThis.document = fakeDocument;
Object.defineProperty(globalThis, "navigator", { value: { userAgent: "node" }, configurable: true, writable: true });
globalThis.matchMedia = () => ({ matches: true });
globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 0);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
// The response carries ok/status: DonorContext now refuses a non-ok fetch
// instead of parsing its body (#143).
globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => users });
globalThis.sessionStorage = makeStorage();

const flushTasks = () => new Promise((resolve) => setTimeout(resolve, 50));

// Mounts a fresh app against the given localStorage; returns the container.
async function mount(storage, { fetchImpl = async () => ({ ok: true, status: 200, json: async () => users }), onContext } = {}) {
  globalThis.localStorage = storage;
  // Keep each scenario's simulated fetch independent of earlier tests.
  globalThis.sessionStorage = makeStorage();
  globalThis.fetch = fetchImpl;
  const container = fakeDocument.createElement("div");
  const reactRoot = createRoot(container);
  // DonorsPage reads and writes its filters through the URL (#138), so the
  // page needs a Router context even in this fake DOM.
  reactRoot.render(createElement(MemoryRouter, null, createElement(DonorProvider, null, createElement(Capture, { onContext }))));
  await flushTasks();
  await flushTasks();
  return { container, reactRoot };
}

const STORAGE_KEY = "hema-saved-donors";

test("restores saved donor ids from localStorage on load", async () => {
  const { container, reactRoot } = await mount(makeStorage({ [STORAGE_KEY]: "[2]" }));
  assert.deepEqual(cardNames(container).length, 3, "all donors should load");
  const toggle = savedToggle(container);
  assert.ok(toggle, "Saved filter toggle missing");
  assert.match(textOf(toggle), /Saved\s*1$/, "Saved count should reflect the stored id");
  click(toggle);
  await flushTasks();
  assert.deepEqual(cardNames(container), ["Ervin Howell"], "Saved filter should show only the stored donor");
  reactRoot.unmount();
});

test("bookmark toggle adds and removes an id, writes it to localStorage, and updates aria-pressed", async () => {
  const storage = makeStorage();
  const { container, reactRoot } = await mount(storage);

  const btn = bookmarkFor(container, "Leanne Graham");
  assert.ok(btn, "bookmark button missing on card");
  assert.equal(btn.attrs["aria-pressed"], "false");
  click(btn);
  await flushTasks();
  assert.equal(JSON.parse(storage.data.get(STORAGE_KEY)).includes(1), true, "saved id not written to localStorage");
  assert.equal(bookmarkFor(container, "Leanne Graham").attrs["aria-pressed"], "true", "aria-pressed should be true after saving");
  assert.match(textOf(savedToggle(container)), /Saved\s*1$/, "Saved count should increase");

  click(bookmarkFor(container, "Leanne Graham"));
  await flushTasks();
  assert.deepEqual(JSON.parse(storage.data.get(STORAGE_KEY)), [], "removed id should be dropped from localStorage");
  assert.equal(bookmarkFor(container, "Leanne Graham").attrs["aria-pressed"], "false");
  reactRoot.unmount();
});

test("Saved filter shows only bookmarked donors and clicking a bookmark does not change the grid other than that", async () => {
  const { container, reactRoot } = await mount(makeStorage());
  click(bookmarkFor(container, "Clementine Bauch"));
  await flushTasks();
  click(savedToggle(container));
  await flushTasks();
  assert.deepEqual(cardNames(container), ["Clementine Bauch"]);
  reactRoot.unmount();
});

test("saved ids persist across a full reload (fresh mount against the same storage)", async () => {
  const storage = makeStorage();
  const first = await mount(storage);
  click(bookmarkFor(first.container, "Ervin Howell"));
  await flushTasks();
  first.reactRoot.unmount();

  const second = await mount(storage);
  assert.match(textOf(savedToggle(second.container)), /Saved\s*1$/, "saved count lost after reload");
  assert.equal(bookmarkFor(second.container, "Ervin Howell").attrs["aria-pressed"], "true", "bookmark state lost after reload");
  second.reactRoot.unmount();
});

test("corrupt stored JSON is treated as an empty shortlist", async () => {
  const { container, reactRoot } = await mount(makeStorage({ [STORAGE_KEY]: "{not json" }));
  assert.match(textOf(savedToggle(container)), /Saved\s*0$/);
  reactRoot.unmount();
});

test("restricted storage (access throws) does not break rendering or toggling", async () => {
  const { container, reactRoot } = await mount(makeStorage({}, { throws: true }));
  assert.equal(cardNames(container).length, 3, "page should still render donors");
  click(bookmarkFor(container, "Leanne Graham"));
  await flushTasks();
  assert.equal(bookmarkFor(container, "Leanne Graham").attrs["aria-pressed"], "true", "in-memory toggle should still work");
  reactRoot.unmount();
});

test("blood type pills hide counts while loading and render updated available donor counts", async () => {
  let resolveFetch;
  let context;
  const fetchImpl = () => new Promise((resolve) => { resolveFetch = resolve; });
  const { container, reactRoot } = await mount(makeStorage(), {
    fetchImpl,
    onContext: (value) => { context = value; },
  });
  const pill = (label) => findButton(container, (button) =>
    classOf(button).split(/\s+/).includes("pill") && textOf(button).startsWith(label),
  );
  const countBadges = () => byClass(container, "pill-count");

  assert.equal(pill("All").attrs["aria-label"], "All blood types");
  assert.equal(pill("A+").attrs["aria-label"], "A positive");
  assert.equal(countBadges().length, 0, "counts stay hidden until donors load");

  const originalRandom = Math.random;
  let randomCall = 0;
  const randomValues = [0, 0.9, 0, 0, 0.75, 0.9, 0, 0, 0, 0.1, 0, 0];
  Math.random = () => randomValues[randomCall++ % randomValues.length];
  resolveFetch({ ok: true, status: 200, json: async () => users });
  await flushTasks();
  Math.random = originalRandom;

  assert.equal(textOf(pill("All")), "All2");
  assert.equal(pill("All").attrs["aria-label"], "All blood types, 2 donors available");
  assert.equal(textOf(pill("A+")), "A+1");
  assert.equal(pill("A+").attrs["aria-label"], "A positive, 1 donor available");
  assert.equal(textOf(pill("O+")), "O+1");
  assert.equal(pill("O+").attrs["aria-label"], "O positive, 1 donor available");

  context.addDonor({
    name: "Cleo Singh", email: "cleo@example.com", city: "Delhi", phone: "3", bloodGroup: "A+", availability: "available",
  });
  await flushTasks();
  assert.equal(textOf(pill("All")), "All3");
  assert.equal(pill("All").attrs["aria-label"], "All blood types, 3 donors available");
  assert.equal(textOf(pill("A+")), "A+2");
  assert.equal(pill("A+").attrs["aria-label"], "A positive, 2 donors available");
  reactRoot.unmount();
});

test("Clear Saved button empties savedIds, updates localStorage, resets showSavedOnly, and shows an info toast", async () => {
  const toasts = [];
  setToastHandler((toast) => toasts.push(toast));
  try {
    const storage = makeStorage({ [STORAGE_KEY]: "[1, 2]" });
    const { container, reactRoot } = await mount(storage);
    const clearBtn = () => findButton(container, (b) => textOf(b).trim() === "Clear Saved");

    assert.ok(clearBtn(), "Clear Saved button should appear when savedIds is non-empty");
    assert.equal(clearBtn().attrs.type, "button");

    click(savedToggle(container));
    await flushTasks();
    assert.equal(savedToggle(container).attrs["aria-pressed"], "true");
    assert.deepEqual([...cardNames(container)].sort(), ["Ervin Howell", "Leanne Graham"]);

    toasts.length = 0;
    click(clearBtn());
    await flushTasks();

    assert.equal(clearBtn(), null, "Clear Saved button should hide when savedIds is empty");
    assert.match(textOf(savedToggle(container)), /Saved\s*0$/);
    assert.equal(savedToggle(container).attrs["aria-pressed"], "false", "showSavedOnly should reset to false");
    assert.deepEqual(cardNames(container).length, 3, "all donors should be visible after clearing");
    assert.deepEqual(JSON.parse(storage.data.get(STORAGE_KEY)), [], "localStorage shortlist should be cleared");
    assert.equal(toasts.some((t) => t.type === "info"), true, "clearing shortlist should show an info toast");
    reactRoot.unmount();
  } finally {
    setToastHandler(null);
  }
});

test("Clear Saved button still appears and clears stale stored ids when savedCount is 0", async () => {
  const storage = makeStorage({ [STORAGE_KEY]: "[999]" });
  const { container, reactRoot } = await mount(storage);
  const clearBtn = () => findButton(container, (b) => textOf(b).trim() === "Clear Saved");

  assert.match(textOf(savedToggle(container)), /Saved\s*0$/);
  assert.ok(clearBtn(), "Clear Saved should still appear when stored savedIds are non-empty");

  click(clearBtn());
  await flushTasks();

  assert.equal(clearBtn(), null);
  assert.deepEqual(JSON.parse(storage.data.get(STORAGE_KEY)), []);
  reactRoot.unmount();
});
