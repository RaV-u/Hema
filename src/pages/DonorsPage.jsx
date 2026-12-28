import React, { useState, useRef, useEffect, useMemo } from "react";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useCanonicalUrl } from "../hooks/useCanonicalUrl";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, ChevronDown, X, Link2, Copy } from "lucide-react";
import { addToast } from "../utils/toast";
import { formatRequestedSummary } from "../utils/requestedSummary";
import { useDonors } from "../context/useDonors";
import { useDebounce } from "../hooks/useDebounce";
import { getTopCities } from "../utils/topCities";
import DonorCard from "../components/DonorCard";
import SkeletonCard from "../components/SkeletonCard";
import DonorModal from "../components/DonorModal";
import WaveBackground from "../components/WaveBackground";
import { compatibleHintFor, isCompatibleDonor } from "../utils/compatibility";
import { isSearchFocusShortcut, isTypingTarget, handleSearchEscape } from "../utils/searchShortcut";
import { countAvailableByGroup } from "../utils/donorCounts";
import { donorBatch, nextDonorBatch, DONOR_BATCH_SIZE } from "../utils/donorPagination.js";
import { buildDonorsPageSchema, injectJsonLd } from "../utils/structuredData";
import { buildDonorsPageMeta, donorsRobotsContent, applyRobotsMeta } from "../utils/donorsMeta";

const BLOOD_GROUPS = ["All", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const GROUP_STORAGE_KEY = "hema-selected-group";
const SORT_COMPARATORS = {
  availability: (a, b) => b.available - a.available,
  donations: (a, b) => b.donationCount - a.donationCount,
  name: (a, b) => a.name.localeCompare(b.name),
};

const CARD_STYLES = Array.from({ length: 9 }, (_, i) => ({
  animationDelay: `${i * 35}ms`,
}));

export default function DonorsPage() {
  const { donors, loading, error, retryFetch, requestDonor, cancelRequest, savedIds, toggleSaveDonor, clearSavedDonors } = useDonors();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedGroup, setSelectedGroup] = useState(() => {
    try {
      // A ?group= query wins (the 404 page's quick chips land here, #188),
      // then the saved preference.
      const fromQuery = searchParams.get("group");
      if (BLOOD_GROUPS.includes(fromQuery)) return fromQuery;
      const saved = sessionStorage.getItem(GROUP_STORAGE_KEY);
      return BLOOD_GROUPS.includes(saved) ? saved : "All";
    } catch {
      return "All";
    }
  });
  // Filters start from the URL so a shared link opens pre-filtered (#138).
  const [searchCity, setSearchCity] = useState(() => searchParams.get("city") ?? "");
  const [showAvailOnly, setShowAvailOnly] = useState(() => searchParams.get("avail") === "1");
  const [showRequestedOnly, setShowRequestedOnly] = useState(false);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState("availability");
  const [includeCompatible, setIncludeCompatible] = useState(() => {
    try {
      // ?compatible=1 comes from the CompatibilityModal "Find donors" CTA.
      return new URLSearchParams(window.location.search).get("compatible") === "1";
    } catch {
      return false;
    }
  });
  const [selectedDonor, setSelectedDonor] = useState(null);
  const searchInputRef = useRef(null);
  const modalOpenRef = useRef(false);
  const debouncedCity = useDebounce(searchCity, 150);
  // Top 5 cities by donor count, offered as one-tap filter chips.
  const topCities = useMemo(() => getTopCities(donors, 5), [donors]);
  // Clearing the search bypasses the debounce so results reset immediately.
  const cityQuery = searchCity.trim() === "" ? "" : debouncedCity.trim();

  // Filters live in the URL so a copied link reopens the same search (#138).
  // Each change rewrites ?group=&city=&avail= in place — replace, not push, so
  // browser Back returns to the previous page rather than replaying keystrokes —
  // and an all-default set clears the query string entirely. The debounced
  // cityQuery drives this so typing writes the URL once, not per keystroke.
  useEffect(() => {
    const params = {};
    if (selectedGroup !== "All") params.group = selectedGroup;
    if (cityQuery) params.city = cityQuery;
    if (showAvailOnly) params.avail = "1";
    setSearchParams(params, { replace: true });
  }, [selectedGroup, cityQuery, showAvailOnly, setSearchParams]);

  useEffect(() => {
    modalOpenRef.current = selectedDonor !== null;
  }, [selectedDonor]);

  useEffect(() => {
    try {
      sessionStorage.setItem(GROUP_STORAGE_KEY, selectedGroup);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [selectedGroup]);

  const filtered = useMemo(
    () =>
      donors
        .filter((d) =>
          selectedGroup === "All" ||
          (includeCompatible ? isCompatibleDonor(selectedGroup, d.bloodGroup) : d.bloodGroup === selectedGroup)
        )
        .filter((d) => d.city.toLowerCase().includes(cityQuery.toLowerCase()))
        .filter((d) => !showAvailOnly || d.available)
        .filter((d) => !showRequestedOnly || d.requested)
        .filter((d) => !showSavedOnly || savedIds.includes(d.id))
        .sort(SORT_COMPARATORS[sortBy]),
    [donors, selectedGroup, includeCompatible, cityQuery, showAvailOnly, showRequestedOnly, showSavedOnly, savedIds, sortBy]
  );

  // Reset synchronously when any filter or sort changes; no stale expanded grid.
  const filterKey = JSON.stringify([selectedGroup, cityQuery, showAvailOnly, showRequestedOnly, showSavedOnly, includeCompatible, sortBy]);
  const [pagination, setPagination] = useState(() => ({ filterKey, limit: DONOR_BATCH_SIZE }));
  const batch = donorBatch(filtered, pagination, filterKey);
  if (pagination.filterKey !== filterKey) {
    setPagination({ filterKey, limit: DONOR_BATCH_SIZE });
  }

  // Live count of available donors per blood group, shown on each type pill.
  const availableByGroup = useMemo(() => countAvailableByGroup(donors, BLOOD_GROUPS), [donors]);

  // Donor types included by "Include Compatible", listed in the same order as the type pills.
  const compatibleHint = compatibleHintFor(selectedGroup, includeCompatible);

  const requestedCount = donors.filter((d) => d.requested).length;
  const savedCount = donors.filter((d) => savedIds.includes(d.id)).length;

  // One click copies every donor currently marked as requested, so the whole
  // list can be pasted into a message to a hospital coordinator (#205).
  const handleCopyRequestList = async () => {
    if (!navigator.clipboard?.writeText) {
      addToast({ type: "error", title: "Copy failed", message: "Clipboard access is not available here.", duration: 3000 });
      return;
    }
    try {
      const summary = formatRequestedSummary(donors);
      await navigator.clipboard.writeText(summary);
      const n = donors.filter((d) => d.requested).length;
      addToast({ type: "success", title: "Copied!", message: `${n} requested donor${n === 1 ? "" : "s"} copied to clipboard.`, duration: 3000 });
    } catch {
      addToast({ type: "error", title: "Copy failed", message: "Please copy details manually.", duration: 3000 });
    }
  };

  // One removable chip per active filter, so a single constraint can be dropped
  // without losing the rest (clearing only that filter's state).
  const activeFilterChips = [
    selectedGroup !== "All" && {
      key: "group",
      label: `Blood type: ${selectedGroup}`,
      spoken: `blood type filter ${selectedGroup}`,
      onRemove: () => {
        setSelectedGroup("All");
        setIncludeCompatible(false);
      },
    },
    searchCity.trim() && {
      key: "city",
      label: `City: ${searchCity.trim()}`,
      spoken: `city filter ${searchCity.trim()}`,
      onRemove: () => setSearchCity(""),
    },
    showAvailOnly && { key: "avail", label: "Available Only", spoken: "Available Only filter", onRemove: () => setShowAvailOnly(false) },
    showRequestedOnly && { key: "requested", label: "Requested Only", spoken: "Requested Only filter", onRemove: () => setShowRequestedOnly(false) },
    showSavedOnly && { key: "saved", label: "Saved", spoken: "Saved filter", onRemove: () => setShowSavedOnly(false) },
    includeCompatible && { key: "compatible", label: "Include Compatible", spoken: "Include Compatible filter", onRemove: () => setIncludeCompatible(false) },
  ].filter(Boolean);

  const clearFilters = () => {
    setSelectedGroup("All");
    setSearchCity("");
    setShowAvailOnly(false);
    setShowRequestedOnly(false);
    setShowSavedOnly(false);
    setSortBy("availability");
    setIncludeCompatible(false);
    // Dropping the filters also drops them from the shared-URL state (#138).
    setSearchParams({}, { replace: true });
  };

  // A filtered URL pasted into a chat reopens the exact search on the other
  // side, so copying it is part of the feature (#138).
  const handleCopySearchLink = async () => {
    if (!navigator.clipboard?.writeText) {
      addToast({ type: "error", title: "Copy failed", message: "Clipboard access is not available here.", duration: 3000 });
      return;
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      addToast({ type: "success", title: "Link copied", message: "This filtered search link is ready to share.", duration: 3000 });
    } catch {
      addToast({ type: "error", title: "Copy failed", message: "Please copy the address bar link manually.", duration: 3000 });
    }
  };

  // "/" or Ctrl+K / Cmd+K jumps to the city search, but never while typing or while the donor dialog is open.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!isSearchFocusShortcut(event)) return;
      // Keep keyboard focus inside the aria-modal dialog while a donor is selected.
      if (modalOpenRef.current) return;
      if (isTypingTarget(document.activeElement)) return;
      event.preventDefault();
      searchInputRef.current?.focus();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const { title, description } = buildDonorsPageMeta({ selectedGroup, cityQuery, showAvailOnly, includeCompatible });
  useDocumentTitle(title, description);
  const robotsContent = donorsRobotsContent({ selectedGroup, cityQuery, showAvailOnly, includeCompatible });
  useEffect(() => {
    if (robotsContent === null) return undefined;
    return applyRobotsMeta(robotsContent);
  }, [robotsContent]);
  useCanonicalUrl("/donors");
  // SearchResultsPage structured data for the donor directory (issue #285).
  useEffect(() => injectJsonLd(buildDonorsPageSchema(), "hema-donors-page"), []);
  return (
    <div className="page-wrapper">
      {/* Page Hero */}
      <section className="page-hero">
        <WaveBackground variant="subtle" />
        <div className="container" style={{ position: "relative", zIndex: 1 }}>
          <span className="page-hero-eyebrow">🩸 Find Donors</span>
          <h1 className="page-hero-title">Blood Donor Directory</h1>
          <p className="page-hero-sub">
            Browse our community of registered blood donors. Filter by blood type or city to find the right match.
          </p>
        </div>
      </section>

      {/* Sticky Filters */}
      <div className="filter-section">
        <div className="container">
          <div className="filter-top">
            <h2 className="filter-heading">Donors</h2>
            <div className="filter-controls">
              {/* City Search */}
              <div className="search-wrap">
                <Search size={15} className="icon-left" />
                <input
                  ref={searchInputRef}
                  className="input"
                  type="text"
                  placeholder="Search by city…"
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  onKeyDown={(e) => handleSearchEscape(e, searchCity, () => setSearchCity(""))}
                  aria-label="Search by city"
                />
                {!searchCity && (
                  <kbd className="search-kbd" aria-hidden="true">/</kbd>
                )}
                {searchCity && (
                  <button
                    className="search-clear"
                    type="button"
                    onClick={() => {
                      setSearchCity("");
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear city search"
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                )}
              </div>
              {/* Sort selector */}
              <select
                className="input select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort donors by"
              >
                <option value="availability">Available First</option>
                <option value="donations">Most Donations</option>
                <option value="name">Name (A-Z)</option>
              </select>
              {/* Available toggle */}
              <button
                className={`toggle-btn ${showAvailOnly ? "on" : ""}`}
                onClick={() => setShowAvailOnly(!showAvailOnly)}
              >
                <SlidersHorizontal size={14} />
                {showAvailOnly ? "Available Only" : "Show All"}
              </button>
              {/* Requested toggle */}
              <button
                className={`toggle-btn ${showRequestedOnly ? "on" : ""}`}
                onClick={() => setShowRequestedOnly(!showRequestedOnly)}
                aria-pressed={showRequestedOnly}
              >
                Requested Only
                {requestedCount > 0 && <span className="badge badge-blood" style={{ marginLeft: "6px" }}>{requestedCount}</span>}
              </button>
              {/* Copy the whole requested list to share it */}
              {requestedCount > 0 && (
                <button
                  type="button"
                  className="toggle-btn"
                  onClick={handleCopyRequestList}
                  aria-label="Copy requested donor list"
                >
                  <Copy size={14} style={{ marginRight: "6px" }} />
                  Copy Request List
                </button>
              )}
              {/* Saved shortlist toggle */}
              <button
                className={`toggle-btn ${showSavedOnly ? "on" : ""}`}
                onClick={() => setShowSavedOnly(!showSavedOnly)}
                aria-pressed={showSavedOnly}
              >
                Saved
                <span className="badge badge-blood" style={{ marginLeft: "6px" }}>{savedCount}</span>
              </button>
              {savedIds.length > 0 && (
                <button
                  type="button"
                  className="toggle-btn"
                  onClick={() => {
                    clearSavedDonors();
                    setShowSavedOnly(false);
                  }}
                  aria-label="Clear saved shortlist"
                >
                  Clear Saved
                </button>
              )}
              {/* Compatible-donor toggle (only meaningful when a blood type is selected) */}
              <button
                className={`toggle-btn ${includeCompatible ? "on" : ""}`}
                onClick={() => setIncludeCompatible(!includeCompatible)}
                disabled={selectedGroup === "All"}
                aria-pressed={includeCompatible}
              >
                Include Compatible
              </button>
            </div>
          </div>

          {/* Quick city chips */}
          {topCities.length > 0 && (
            <div className="city-chips" role="group" aria-label="Quick city filters">
              <span className="pills-label">City:</span>
              {topCities.map((city) => {
                const active = searchCity.toLowerCase() === city.toLowerCase();
                return (
                  <button
                    key={city}
                    type="button"
                    className={`pill ${active ? "active" : ""}`}
                    aria-pressed={active}
                    onClick={() => setSearchCity(active ? "" : city)}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          )}

          {/* Blood type pills */}
          <div className="blood-pills" role="group" aria-label="Filter by blood type">
            <span className="pills-label">Type:</span>
            {BLOOD_GROUPS.map((bg) => {
              const count = availableByGroup[bg];
              const spoken = bg === "All" ? "All blood types" : bg.replace("+", " positive").replace("-", " negative");
              return (
                <button
                  key={bg}
                  className={`pill ${selectedGroup === bg ? "active" : ""}`}
                  onClick={() => {
                    setSelectedGroup(bg);
                    if (bg === "All") setIncludeCompatible(false);
                  }}
                  aria-pressed={selectedGroup === bg}
                  aria-label={loading ? spoken : `${spoken}, ${count} ${count === 1 ? "donor" : "donors"} available`}
                >
                  {bg}
                  {!loading && <span className="pill-count" aria-hidden="true">{count}</span>}
                </button>
              );
            })}
          </div>

          {/* Removable chips for each active filter */}
          {activeFilterChips.length > 0 && (
            <div className="active-filter-chips" role="group" aria-label="Active filters">
              <span className="pills-label">Active:</span>
              {activeFilterChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  className="active-filter-chip"
                  onClick={chip.onRemove}
                  aria-label={`Remove ${chip.spoken}`}
                >
                  {chip.label}
                  <X size={12} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          {/* Results info */}
          <div className="results-bar" style={{ marginTop: "14px" }}>
            <p className="results-text">
              Showing <strong>{batch.items.length}</strong> of {filtered.length} matching donors ({donors.length} total)
              {selectedGroup !== "All" && <> · Blood type <strong>{selectedGroup}</strong>{includeCompatible && <> (incl. compatible)</>}</>}
              {cityQuery && <> · City contains <strong>"{cityQuery}"</strong></>}
              {showAvailOnly && <> · <strong>Available only</strong></>}
              {showRequestedOnly && <> · <strong>Requested only</strong></>}
              {showSavedOnly && <> · <strong>Saved only</strong></>}
            </p>
            {/* Announced politely so screen-reader users hear which donor types were added. */}
            <p className="compat-hint" aria-live="polite">
              {compatibleHint && <>Showing compatible donors for {selectedGroup}: {compatibleHint}</>}
            </p>
            <div className="results-actions" style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                className="btn btn-ghost"
                style={{ padding: "5px 14px", fontSize: "12px" }}
                onClick={handleCopySearchLink}
                aria-label="Copy a shareable link to these filtered results"
              >
                <Link2 size={13} aria-hidden="true" style={{ marginRight: "5px" }} />
                Copy Search Link
              </button>
              {(selectedGroup !== "All" || searchCity || showAvailOnly || showRequestedOnly || showSavedOnly || includeCompatible) && (
                <button className="btn btn-ghost" style={{ padding: "5px 14px", fontSize: "12px" }} onClick={clearFilters}>
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <section className="donors-section">
        <div className="container">
          <div className="donor-grid" aria-busy={loading}>
            {loading ? (
              <>
                <span className="sr-only" role="status">Loading donors…</span>
                {Array.from({ length: 9 }).map((_, i) => <SkeletonCard key={i} />)}
              </>
            ) : error && donors.length === 0 ? (
              <div className="empty-state" role="alert">
                <span className="empty-icon">⚠️</span>
                <h3>Couldn't load donors</h3>
                <p>Check your connection — the donor list failed to load.</p>
                <div className="empty-state-actions">
                  <button type="button" className="btn btn-primary" onClick={retryFetch}>
                    Retry Connection
                  </button>
                </div>
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">🔍</span>
                <h3>No donors found</h3>
                <p>Try a different blood type or city to find donors near you.</p>
                <div className="empty-state-actions">
                  {searchCity && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setSearchCity("")}
                    >
                      Search All Cities
                    </button>
                  )}
                  {selectedGroup !== "All" && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setSelectedGroup("All")}
                    >
                      All Blood Types
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={clearFilters}
                  >
                    Clear all filters
                  </button>
                </div>
              </div>
            ) : (
              batch.items.map((donor, i) => (
                <DonorCard
                  key={donor.id}
                  donor={donor}
                  onRequest={requestDonor}
                  onCancel={cancelRequest}
                  onViewDetails={setSelectedDonor}
                  isSaved={savedIds.includes(donor.id)}
                  onToggleSave={toggleSaveDonor}
                  style={CARD_STYLES[Math.min(i, CARD_STYLES.length - 1)]}
                />
              ))
            )}
          </div>
          {!loading && batch.remaining > 0 && (
            <div className="empty-state-actions" style={{ marginTop: 24, justifyContent: "center" }}>
              <button type="button" className="btn btn-secondary"
                onClick={() => setPagination(previous => nextDonorBatch(previous, filterKey))}>
                Show More Donors ({batch.remaining} remaining)
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Modal */}
      {selectedDonor && (
        <DonorModal
          donor={donors.find((d) => d.id === selectedDonor.id) || selectedDonor}
          onClose={() => setSelectedDonor(null)}
          onRequest={(id) => { requestDonor(id); setSelectedDonor(null); }}
          onCancel={cancelRequest}
        />
      )}
    </div>
  );
}