import React, { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { addToast } from "../utils/toast";
import { playSuccessChime } from "../utils/feedback";
import { DonorContext } from "./context";
import { readDonorCache, writeDonorCache, clearDonorCache } from "../utils/donorCache.js";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const SAVED_DONORS_KEY = "hema-saved-donors";

function readSavedIds() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_DONORS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function DonorProvider({ children }) {
  const [initialCache] = useState(readDonorCache);
  const [donors, setDonors] = useState(() => initialCache ?? []);
  const [loading, setLoading] = useState(() => initialCache === null);
  const [error, setError] = useState(null);
  const [savedIds, setSavedIds] = useState(readSavedIds);

  const donorsRef = useRef(donors);
  const savedIdsRef = useRef(savedIds);

  useEffect(() => {
    donorsRef.current = donors;
  }, [donors]);

  useEffect(() => {
    savedIdsRef.current = savedIds;
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_DONORS_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [savedIds]);

  const controllerRef = useRef(null);

  // One shared loader for the initial fetch and every retry: it checks
  // r.ok so an HTTP error is caught as a fetch error instead of surfacing
  // as a broken JSON parse (#143). It only touches state from the promise
  // callbacks, never synchronously, so the mount effect that calls it does
  // not trigger a cascading render.
  const startFetch = useCallback((controller) => {
    fetch("https://jsonplaceholder.typicode.com/users", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to fetch donors (HTTP ${r.status})`);
        return r.json();
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        const mapped = data.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          city: u.address.city,
          phone: u.phone,
          company: u.company.name,
          bloodGroup: BLOOD_GROUPS[Math.floor(Math.random() * BLOOD_GROUPS.length)],
          available: Math.random() > 0.3,
          requested: false,
          donationCount: Math.floor(Math.random() * 15) + 1,
          lastDonated: `${Math.floor(Math.random() * 11) + 1} months ago`,
        }));
        writeDonorCache(mapped);
        setDonors(mapped);
        setLoading(false);
        const avail = mapped.filter((d) => d.available).length;
        setTimeout(() => {
          addToast({ type: "info", title: "Donors loaded", message: `${avail} donors available in your area`, duration: 4000 });
        }, 700);
      })
      .catch((e) => {
        if (controller.signal.aborted || e.name === "AbortError") return;
        setError(e);
        setLoading(false);
        addToast({ type: "error", title: "Failed to load donors", message: "Check your connection and try again.", duration: 6000 });
      });
  }, []);

  useEffect(() => {
    if (initialCache === null) {
      const controller = new AbortController();
      controllerRef.current = controller;
      startFetch(controller);
    }
    // Abort the latest attempt, including a manual retry, on unmount.
    return () => controllerRef.current?.abort();
  }, [initialCache, startFetch]);

  const retryFetch = useCallback(() => {
    // A double-click while a request is in flight re-enters the same guarded
    // path: the previous attempt is aborted before the new one starts.
    controllerRef.current?.abort();
    clearDonorCache();
    const controller = new AbortController();
    controllerRef.current = controller;
    setLoading(true);
    setError(null);
    startFetch(controller);
  }, [startFetch]);

  const requestDonor = useCallback((id) => {
    const donor = donorsRef.current.find((d) => d.id === id);
    if (!donor || !donor.available || donor.requested) return;
    setDonors((prev) => prev.map((d) => d.id === id ? { ...d, requested: true } : d));
    // Sensory confirmation that the dispatch went out: a soft chime and a
    // 15 ms pulse, both silently skipped where unsupported (#67).
    playSuccessChime();
    addToast({ type: "success", title: "Request sent!", message: `Demonstration request to ${donor.name} recorded.`, duration: 4500 });
  }, []);

  const cancelRequest = useCallback((id) => {
    const donor = donorsRef.current.find((d) => d.id === id);
    setDonors((prev) => prev.map((d) => (d.id === id ? { ...d, requested: false } : d)));
    addToast({ type: "info", title: "Request cancelled", message: `Request to ${donor?.name} withdrawn.`, duration: 3500 });
  }, []);

  const toggleSaveDonor = useCallback((id) => {
    const donor = donorsRef.current.find((d) => d.id === id);
    const isSaved = savedIdsRef.current.includes(id);
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    addToast(isSaved
      ? { type: "info", title: "Removed from saved", message: `${donor?.name ?? "Donor"} removed from your shortlist.`, duration: 3000 }
      : { type: "success", title: "Donor saved", message: `${donor?.name ?? "Donor"} added to your shortlist.`, duration: 3000 });
  }, []);

  const clearSavedDonors = useCallback(() => {
    setSavedIds([]);
    try {
      localStorage.setItem(SAVED_DONORS_KEY, "[]");
    } catch {
      // Ignore storage errors in restricted environments
    }
    addToast({ type: "info", title: "Saved list cleared", message: "All saved donors have been removed from your shortlist.", duration: 3000 });
  }, []);

  const addDonor = useCallback((donorData) => {
    const newDonor = {
      id: Date.now(),
      name: donorData.name.trim(),
      email: donorData.email.trim(),
      city: donorData.city,
      phone: donorData.phone.trim(),
      company: "Community Volunteer",
      bloodGroup: donorData.bloodGroup,
      available: donorData.availability === "available",
      requested: false,
      donationCount: 0,
      lastDonated: "New donor",
      isNew: true,
    };
    setDonors((prev) => [newDonor, ...prev]);
  }, []);

  const value = useMemo(
    () => ({ donors, loading, error, retryFetch, requestDonor, cancelRequest, addDonor, savedIds, toggleSaveDonor, clearSavedDonors }),
    [donors, loading, error, retryFetch, requestDonor, cancelRequest, addDonor, savedIds, toggleSaveDonor, clearSavedDonors]
  );

  return (
    <DonorContext.Provider value={value}>
      {children}
    </DonorContext.Provider>
  );
}

