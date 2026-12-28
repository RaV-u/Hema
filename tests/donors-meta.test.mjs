// Filter-aware document title/description for the donor directory
// (issue #284): a pure helper builds the meta from the active filters.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildDonorsPageMeta, donorsRobotsContent, applyRobotsMeta } from "../src/utils/donorsMeta.js";

const DEFAULT_META = {
  title: "Find Blood Donors | HEMA - Blood Donor Finder",
  description:
    "Search and filter available blood donors by blood group and city on HEMA.",
};

test("default state falls back to the standard title and description", () => {
  assert.deepEqual(buildDonorsPageMeta(), DEFAULT_META);
  assert.deepEqual(buildDonorsPageMeta({}), DEFAULT_META);
  assert.deepEqual(
    buildDonorsPageMeta({ selectedGroup: "All", cityQuery: "", showAvailOnly: false }),
    DEFAULT_META,
  );
});

test("blood group only is named in the title and description", () => {
  assert.deepEqual(buildDonorsPageMeta({ selectedGroup: "O-" }), {
    title: "O- Blood Donors | HEMA - Blood Donor Finder",
    description: "Find O- blood donors on HEMA.",
  });
});

test("city only is named in the title and description", () => {
  assert.deepEqual(buildDonorsPageMeta({ cityQuery: "Mumbai" }), {
    title: "Blood Donors in Mumbai | HEMA - Blood Donor Finder",
    description: "Find blood donors in Mumbai on HEMA.",
  });
});

test("availability flag alone prefixes the subject", () => {
  assert.deepEqual(buildDonorsPageMeta({ showAvailOnly: true }), {
    title: "Available Blood Donors | HEMA - Blood Donor Finder",
    description: "Find available blood donors on HEMA.",
  });
});

test("blood group and city combine as in a shared filtered URL", () => {
  assert.deepEqual(
    buildDonorsPageMeta({ selectedGroup: "O-", cityQuery: "Mumbai", showAvailOnly: true }),
    {
      title: "Available O- Blood Donors in Mumbai | HEMA - Blood Donor Finder",
      description: "Find available O- blood donors in Mumbai on HEMA.",
    },
  );
  assert.equal(
    buildDonorsPageMeta({ selectedGroup: "O-", cityQuery: "Mumbai" }).title,
    "O- Blood Donors in Mumbai | HEMA - Blood Donor Finder",
  );
});

test("blood group with availability, and city with availability", () => {
  assert.equal(
    buildDonorsPageMeta({ selectedGroup: "A+", showAvailOnly: true }).title,
    "Available A+ Blood Donors | HEMA - Blood Donor Finder",
  );
  assert.equal(
    buildDonorsPageMeta({ cityQuery: "Pune", showAvailOnly: true }).title,
    "Available Blood Donors in Pune | HEMA - Blood Donor Finder",
  );
});

test("whitespace-only and padded filter values fall back or are trimmed", () => {
  assert.deepEqual(
    buildDonorsPageMeta({ selectedGroup: "All", cityQuery: "   ", showAvailOnly: false }),
    DEFAULT_META,
  );
  assert.equal(
    buildDonorsPageMeta({ cityQuery: "  Mumbai  " }).title,
    "Blood Donors in Mumbai | HEMA - Blood Donor Finder",
  );
});

test("includeCompatible describes donors compatible with the recipient group", () => {
  assert.deepEqual(
    buildDonorsPageMeta({ selectedGroup: "A+", includeCompatible: true }),
    {
      title: "Blood Donors Compatible with A+ | HEMA - Blood Donor Finder",
      description: "Find blood donors compatible with A+ on HEMA.",
    },
  );
  assert.deepEqual(
    buildDonorsPageMeta({
      selectedGroup: "A+",
      cityQuery: "Mumbai",
      showAvailOnly: true,
      includeCompatible: true,
    }),
    {
      title: "Available Blood Donors Compatible with A+ in Mumbai | HEMA - Blood Donor Finder",
      description: "Find available blood donors compatible with A+ in Mumbai on HEMA.",
    },
  );
  // Disabled compatibility mode (or "All") keeps the exact-group wording.
  assert.equal(
    buildDonorsPageMeta({ selectedGroup: "A+", includeCompatible: false }).title,
    "A+ Blood Donors | HEMA - Blood Donor Finder",
  );
  assert.deepEqual(
    buildDonorsPageMeta({ selectedGroup: "All", includeCompatible: true }),
    DEFAULT_META,
  );
});

test("DonorsPage feeds the computed meta to useDocumentTitle", () => {
  const page = readFileSync(new URL("../src/pages/DonorsPage.jsx", import.meta.url), "utf8");
  assert.ok(
    page.includes('import { buildDonorsPageMeta, donorsRobotsContent, applyRobotsMeta } from "../utils/donorsMeta";'),
    "DonorsPage must import buildDonorsPageMeta",
  );
  assert.match(
    page,
    /buildDonorsPageMeta\(\{\s*selectedGroup,\s*cityQuery,\s*showAvailOnly,\s*includeCompatible\s*\}\)/,
    "DonorsPage must build meta from selectedGroup, cityQuery, showAvailOnly, and includeCompatible",
  );
  // The shared city query is trimmed once, so filtering, URL state, and
  // metadata agree on padded / whitespace-only input.
  assert.match(
    page,
    /const cityQuery = searchCity\.trim\(\) === "" \? "" : debouncedCity\.trim\(\);/,
    "DonorsPage must normalize cityQuery by trimming the debounced value",
  );
  assert.ok(
    page.includes("useDocumentTitle(title, description)"),
    "DonorsPage must pass the computed title and description to useDocumentTitle",
  );
});

test("robots content is absent for default filters and noindex for any active URL filter", () => {
  assert.equal(donorsRobotsContent(), null);
  assert.equal(donorsRobotsContent({ selectedGroup: "All", cityQuery: "  " }), null);
  for (const filters of [
    { selectedGroup: "O-" },
    { cityQuery: "Mumbai" },
    { showAvailOnly: true },
    { includeCompatible: true },
    { selectedGroup: "A+", cityQuery: "Mumbai", showAvailOnly: true },
  ]) {
    assert.equal(donorsRobotsContent(filters), "noindex, follow");
  }
});

function fakeDocument(existingContent) {
  let tag = null;
  const doc = {
    querySelector: () => tag,
    createElement() {
      const attrs = new Map();
      return {
        getAttribute: (name) => attrs.get(name) ?? null,
        setAttribute: (name, value) => attrs.set(name, value),
        removeAttribute: (name) => attrs.delete(name),
        remove: () => { tag = null; },
      };
    },
    head: { appendChild: (node) => { tag = node; } },
  };
  if (existingContent !== undefined) {
    tag = doc.createElement("meta");
    tag.setAttribute("name", "robots");
    if (existingContent !== null) tag.setAttribute("content", existingContent);
  }
  return doc;
}

test("robots tag is removed after an active filter clears or the route unmounts", () => {
  const doc = fakeDocument();
  const cleanup = applyRobotsMeta("noindex, follow", doc);
  assert.equal(doc.querySelector().getAttribute("content"), "noindex, follow");
  cleanup();
  assert.equal(doc.querySelector(), null);
  const secondCleanup = applyRobotsMeta("noindex, follow", doc);
  secondCleanup();
  assert.equal(doc.querySelector(), null);
});

test("robots cleanup restores an existing directive or an absent content attribute", () => {
  for (const content of ["index, follow", null]) {
    const doc = fakeDocument(content);
    const original = doc.querySelector();
    const cleanup = applyRobotsMeta("noindex, follow", doc);
    assert.equal(doc.querySelector(), original);
    assert.equal(original.getAttribute("content"), "noindex, follow");
    cleanup();
    assert.equal(doc.querySelector(), original);
    assert.equal(original.getAttribute("content"), content);
  }
});

test("DonorsPage applies robots meta only while filters are active", () => {
  const page = readFileSync(new URL("../src/pages/DonorsPage.jsx", import.meta.url), "utf8");
  assert.match(page, /donorsRobotsContent\(\{ selectedGroup, cityQuery, showAvailOnly, includeCompatible \}\)/);
  assert.match(page, /if \(robotsContent === null\) return undefined;\s*return applyRobotsMeta\(robotsContent\);\s*\}, \[robotsContent\]\)/);
});
