import React, { Component, useState, useEffect, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import "./App.css";
import { applyThemeColor } from "./utils/themeColor.js";

import { DonorProvider } from "./context/DonorContext";
import { useDonors } from "./context/useDonors";
import Navbar      from "./components/Navbar";
import Footer      from "./components/Footer";
import ToastContainer from "./components/ToastContainer";
import ScrollToTop from "./components/ScrollToTop";
import BackToTop from "./components/BackToTop";
import ErrorBoundary from "./components/ErrorBoundary";

const HomePage        = lazy(() => import("./pages/HomePage"));
const DonorsPage      = lazy(() => import("./pages/DonorsPage"));
const BecomeDonorPage = lazy(() => import("./pages/BecomeDonorPage"));
const AboutPage       = lazy(() => import("./pages/AboutPage"));
const HowItWorksPage  = lazy(() => import("./pages/HowItWorksPage"));
const NotFoundPage    = lazy(() => import("./pages/NotFoundPage"));

function RouteFallback() {
  return (
    <div className="route-loading" role="status" aria-live="polite">
      <span className="route-loading-spinner" aria-hidden="true" />
      <span>Loading page…</span>
    </div>
  );
}

// Catches failed route chunk loads (network errors, or a stale tab after a deploy
// changed the hashed filenames) so the route area shows a recovery message
// instead of leaving the Suspense fallback pending or crashing the app.
class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="route-loading route-error" role="alert">
        <span>This page could not be loaded. Check your connection, then reload.</span>
        <button type="button" className="route-error-retry" onClick={() => window.location.reload()}>
          Reload page
        </button>
      </div>
    );
  }
}

function AppShell({ darkMode, setDarkMode }) {
  const { donors, loading } = useDonors();
  const liveCount = loading ? null : donors.filter((d) => d.available).length;

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <ScrollToTop />
      <BackToTop />
      <Navbar darkMode={darkMode} setDarkMode={setDarkMode} liveCount={liveCount} />

      <main id="main-content" tabIndex={-1} style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <RouteErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/"              element={<HomePage />} />
              <Route path="/donors"        element={<DonorsPage />} />
              <Route path="/become-donor"  element={<BecomeDonorPage />} />
              <Route path="/how-it-works"  element={<HowItWorksPage />} />
              <Route path="/about"         element={<AboutPage />} />
              <Route path="*"              element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </RouteErrorBoundary>
      </main>

      <Footer />
      <ToastContainer />
    </>
  );
}

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      localStorage.removeItem("hema-theme");
      const saved = localStorage.getItem("hema-user-theme");
      if (saved === "dark") return true;
      if (saved === "light") return false;
    } catch {
      // Fallback for restricted storage environments
    }
    return false; // Default to Light theme
  });

  useEffect(() => {
    applyThemeColor(darkMode);
    try {
      document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
      localStorage.setItem("hema-user-theme", darkMode ? "dark" : "light");
    } catch {
      // Fallback for restricted storage environments
    }
  }, [darkMode]);

  return (
    <BrowserRouter>
      <ErrorBoundary>
        <DonorProvider>
          <AppShell darkMode={darkMode} setDarkMode={setDarkMode} />
        </DonorProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
