// Builds the document title and meta description for the donor directory
// from the active filters, so a shared or bookmarked filtered URL (for
// example /donors?group=O-&city=Mumbai&avail=1) reads clearly in browser
// tabs and search results. With no filters active it falls back to the
// standard DonorsPage title and description.
const DEFAULT_TITLE = "Find Blood Donors | HEMA - Blood Donor Finder";
const DEFAULT_DESCRIPTION =
  "Search and filter available blood donors by blood group and city on HEMA.";
const SITE_SUFFIX = "HEMA - Blood Donor Finder";

export function buildDonorsPageMeta(filters = {}) {
  const { selectedGroup, cityQuery, showAvailOnly, includeCompatible } = filters ?? {};

  const group = typeof selectedGroup === "string" ? selectedGroup.trim() : "";
  const hasGroup = group !== "" && group.toLowerCase() !== "all";
  const city = typeof cityQuery === "string" ? cityQuery.trim() : "";
  const hasCity = city !== "";
  const availableOnly = Boolean(showAvailOnly);
  // Compatibility mode only changes the wording when a specific recipient
  // group is selected; with "All" there is no recipient group to be
  // compatible with, so keep the exact/default wording.
  const compatibleWithGroup = hasGroup && Boolean(includeCompatible);

  if (!hasGroup && !hasCity && !availableOnly) {
    return { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION };
  }

  const titleSubject = compatibleWithGroup
    ? `${availableOnly ? "Available " : ""}Blood Donors Compatible with ${group}` +
      (hasCity ? ` in ${city}` : "")
    : `${availableOnly ? "Available " : ""}${hasGroup ? `${group} ` : ""}Blood Donors` +
      (hasCity ? ` in ${city}` : "");
  const descriptionSubject = compatibleWithGroup
    ? `${availableOnly ? "available " : ""}blood donors compatible with ${group}` +
      (hasCity ? ` in ${city}` : "")
    : `${availableOnly ? "available " : ""}${hasGroup ? `${group} ` : ""}blood donors` +
      (hasCity ? ` in ${city}` : "");

  return {
    title: `${titleSubject} | ${SITE_SUFFIX}`,
    description: `Find ${descriptionSubject} on HEMA.`,
  };
}

export function donorsRobotsContent(filters = {}) {
  const { selectedGroup, cityQuery, showAvailOnly, includeCompatible } = filters ?? {};
  const group = typeof selectedGroup === "string" ? selectedGroup.trim().toLowerCase() : "";
  const city = typeof cityQuery === "string" ? cityQuery.trim() : "";
  return (group !== "" && group !== "all") || city !== "" || showAvailOnly || includeCompatible
    ? "noindex, follow"
    : null;
}

// Restore the original tag (including an absent content attribute) when the
// route or filter state changes. Only remove a tag that this call created.
export function applyRobotsMeta(content, doc = document) {
  const previous = doc.querySelector('meta[name="robots"]');
  const previousContent = previous?.getAttribute("content") ?? null;
  const meta = previous ?? doc.createElement("meta");
  if (!previous) {
    meta.setAttribute("name", "robots");
    doc.head.appendChild(meta);
  }
  meta.setAttribute("content", content);

  return () => {
    if (!previous) meta.remove();
    else if (previousContent === null) meta.removeAttribute("content");
    else meta.setAttribute("content", previousContent);
  };
}
