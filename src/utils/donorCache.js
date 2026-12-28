// Cache only mapped records from the public JSONPlaceholder demo endpoint.
export const DONOR_CACHE_KEY = "hema-demo-donors-v1";
export const DONOR_CACHE_TTL_MS = 5 * 60 * 1000;

export function readDonorCache(now = Date.now()) {
  try {
    const entry = JSON.parse(sessionStorage.getItem(DONOR_CACHE_KEY) || "null");
    if (!entry || !Number.isFinite(entry.savedAt) || entry.savedAt > now ||
        now - entry.savedAt >= DONOR_CACHE_TTL_MS || !Array.isArray(entry.donors) ||
        !entry.donors.every(d => d && Number.isFinite(d.id) && typeof d.name === "string" &&
          typeof d.city === "string" && typeof d.bloodGroup === "string" &&
          typeof d.available === "boolean" && typeof d.donationCount === "number" &&
          typeof d.email === "string" && typeof d.phone === "string" &&
          typeof d.company === "string" && typeof d.lastDonated === "string" &&
          d.requested === false)) return null;
    return entry.donors;
  } catch {
    return null;
  }
}

export function writeDonorCache(donors, now = Date.now()) {
  try {
    sessionStorage.setItem(DONOR_CACHE_KEY, JSON.stringify({ savedAt: now, donors }));
  } catch {
    // Restricted storage must not prevent live fetching.
  }
}

export function clearDonorCache() {
  try {
    sessionStorage.removeItem(DONOR_CACHE_KEY);
  } catch {
    // Restricted storage must not prevent an explicit retry.
  }
}
