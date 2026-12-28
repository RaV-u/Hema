<div id="top"></div>

<div align="center">

<img src="./public/hema-logo.svg" alt="HEMA Blood Donor Network" width="88" height="96" />

# HEMA - Community Blood Donor Network

**Connecting Lifesavers with Those in Critical Need.**  
*Find the Right Donor. Save a Life Today.*

<br />

[![Live App](https://img.shields.io/badge/Live_App-hema--blood.vercel.app-E11D48.svg?style=for-the-badge&logo=vercel&logoColor=white&color=E11D48)](https://hema-blood.vercel.app)
[![CI](https://github.com/TheVicky1/Hema/actions/workflows/ci.yml/badge.svg)](https://github.com/TheVicky1/Hema/actions/workflows/ci.yml)
[![Hacktoberfest 2026](https://img.shields.io/badge/Hacktoberfest-2026-ff79c6.svg?style=for-the-badge&logo=hacktoberfest&logoColor=white)](https://hacktoberfest.com/)
[![Good First Issues](https://img.shields.io/github/issues/TheVicky1/Hema/good%20first+issue?style=for-the-badge&color=7057ff&label=Good%20First%20Issues)](https://github.com/TheVicky1/Hema/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)
[![First Timers Only](https://img.shields.io/badge/First--Timers--Only-Friendly-7057ff.svg?style=for-the-badge)](https://www.firsttimersonly.com/)
[![Up For Grabs](https://img.shields.io/badge/Up--For--Grabs-Listed-00b0ff.svg?style=for-the-badge)](https://up-for-grabs.net/)
[![Contributions Welcome](https://img.shields.io/badge/Contributions-Welcome-0e8a16.svg?style=for-the-badge)](docs/CONTRIBUTING.md)
[![React](https://img.shields.io/badge/React-19.2-050505.svg?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.3-050505.svg?style=for-the-badge&logo=vite&logoColor=646CFF)](https://vitejs.dev/)
[![React Router](https://img.shields.io/badge/React_Router-v7-050505.svg?style=for-the-badge&logo=reactrouter&logoColor=CA4245)](https://reactrouter.com/)
[![Lucide](https://img.shields.io/badge/Lucide-Icons-050505.svg?style=for-the-badge&logo=lucide&logoColor=F56565)](https://lucide.dev/)

<br />

> 🌐 **Live Production Deployment**: Experience HEMA live in action at **[https://hema-blood.vercel.app](https://hema-blood.vercel.app)**  
> 🩸 **Emergency Blood Network**: Real-time donor matching, blood compatibility intelligence, offline-ready PWA shell, and one-click emergency coordination.

<br />

[Live Demo](https://hema-blood.vercel.app) · [About](#about) · [Quick Start](#quick-start) · [Core Features](#core-features) · [System & Architecture](#system--architecture-diagrams) · [Project Structure](#project-structure) · [CI/CD & Testing](#cicd--quality-gates) · [Documentation](#documentation) · [Contributors](#contributors--community)

</div>

---

<div align="center">
  <h2>About</h2>
</div>

Every two seconds, an individual somewhere in the world requires an urgent blood transfusion. Yet critical emergency operations routinely suffer from **fragmented donor databases**, **stale contact records**, and **bureaucratic friction** during the golden hour when every minute counts.

**Blood cannot be manufactured. Human connection is the only cure.**

**HEMA** is an open-source, community-driven **Blood Donor Platform** built with **React 19**, **Vite 7**, **React Router v7**, and **Lucide React** to bridge the critical gap between blood donors and patients facing medical emergencies. Rather than functioning as a passive contact spreadsheet, HEMA delivers an active, accessible, offline-capable coordination system unifying instant blood type filtering, compatibility matching, verified city search, live donor availability, and friction-free emergency requests.

### Foundational Principles

1. **Zero-Friction Emergency Dispatch**: Blood requests are dispatched with a single click without forcing patients or families through mandatory account registrations, paywalls, or complex forms.
2. **Temporal Availability**: Real-time availability badges differentiate between active volunteers ready to donate today and off-duty donors who recently completed a donation cycle.
3. **Privacy-First Data Architecture**: Donor contact credentials remain protected behind the active request workflow and are excluded from public cards and social share payloads.
4. **WCAG 2.1 AA Accessibility & Minimalist Aesthetic**: Pure crisp white (`#FFFFFF`) and deep OLED Obsidian (`#0C0C0C`) themes, keyboard-first navigation (`/`, `Ctrl+K`, `Escape`, focus traps), and `prefers-reduced-motion` support.
5. **Open Source & Beginner Friendly**: Modular components, zero-database local setup, Node built-in unit tests (`node --test`), and fast-track PR reviews.

---

<div align="center">
  <h2>Quick Start</h2>
</div>

### Prerequisites

- **Node.js**: `v20.x` or higher (LTS recommended)
- **Package Manager**: `npm` (v10+)
- **Git**: Installed and configured

### Local Setup

```bash
# 1. Clone your fork or the repository
git clone https://github.com/TheVicky1/Hema.git
cd Hema

# 2. Install reproducible dependencies
npm install

# 3. Start local development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser to access HEMA.

### Available npm Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite 7 development server at `http://localhost:5173` with Hot Module Replacement (HMR). |
| `npm run build` | Compiles and bundles the application for production in `dist/`, generating `dist/offline-assets.js` for the PWA service worker. |
| `npm run lint` | Runs ESLint 9 across all `.js` and `.jsx` files using `eslint.config.js`. |
| `npm run preview` | Starts a local server to preview the production build in `dist/`. Run `npm run build` first. |
| `npm run test:unit` | Runs the Node.js built-in `node --test` suite across `src/utils/*.test.mjs` and `tests/*.test.mjs`. |

### Pre-PR Verification Suite

Run all local CI checks before opening a pull request:

```bash
node scratch/secret-scan.mjs
node scratch/check-links.mjs
node scratch/check-dependency-health.mjs
npm run test:unit
npm run lint
npm run build
```

---

<div align="center">
  <h2>Core Features</h2>
</div>

HEMA unifies **16+ integrated capabilities** across donor discovery, accessibility, SEO, PWA resilience, and performance:

| System | Capabilities | Status |
| :--- | :--- | :---: |
| **Command Navigation & i18n** | 72px centered header, active underline, live available-donor counter pill, mobile drawer with `Escape` close & scroll lock, route chunk prefetching on hover/focus, and `en`/`hi`/`es` locale switcher syncing `<html lang>`. | ✔ Production |
| **Live Donor Directory** | Multi-criteria filtering by blood group pills (with live per-group counts), debounced city search (`useDebounce`), top-city quick chips, `/` & `Ctrl+K`/`Cmd+K` shortcuts, removable active filter chips, and `Sort By` comparator. | ✔ Production |
| **Compatibility Intelligence** | `Include Compatible` donor toggle with live compatibility hint, plus interactive `CompatibilityModal` showing donor/recipient rules and direct `Find Compatible Donors` CTA. | ✔ Production |
| **Memoized Donor Cards** | `React.memo` cards with initials avatars, `New` badge for session-registered donors, accessible blood-group & city labels, Quick-Copy summary, Bookmark shortlist toggle, and Web Share API (WhatsApp / X fallback). | ✔ Production |
| **Saved & Requested Shortlists** | `localStorage`-backed Saved shortlist (`Clear Saved` button + toast), `Requested Only` filter, `Undo Request`, and one-click `Copy Request List` summary for hospital coordinators. | ✔ Production |
| **Accessible Modals & Print** | `DonorModal` and `CompatibilityModal` with `role="dialog"`, `aria-modal="true"`, `Tab`/`Shift+Tab` focus trap, `Escape` dismiss, body scroll lock, focus restoration, and `@media print` donor summary stylesheet. | ✔ Production |
| **Donor Registration** | Self-contained `BecomeDonorPage` form with `validateDonorForm`, `aria-invalid`/`aria-describedby`, focus-first-invalid-field, `Reset Form` action, and instant `DonorContext` directory injection. | ✔ Production |
| **Eligibility & FAQ Walkthrough** | 4-criteria `EligibilityCheck` widget with 90-day **Next Eligible Donation Date** estimator, 5-step donation timeline, `EmergencyBanner`, and single-open + `Expand All`/`Collapse All` FAQ accordion. | ✔ Production |
| **PWA & Offline Shell** | `public/manifest.json`, `public/sw.js`, and Vite `hema-offline-assets` plugin caching static shell chunks while keeping live donor API data out of Cache Storage. | ✔ Production |
| **SEO & Structured Data** | Per-route `<title>`, `description`, `og:*`, `twitter:*`, `canonical`, filter-aware `DonorsPage` meta, `robots.txt`, `sitemap.xml` (`<lastmod>`), `404` `noindex`, and JSON-LD (`WebApplication`, `WebSite` `SearchAction`, `Organization`, `SearchResultsPage`, `WebPage`, `FAQPage`). | ✔ Production |
| **Resilience & Feedback** | `ErrorBoundary`, lazy-route `RouteErrorBoundary`, `AbortController` fetch + `Retry` state, `ToastContainer` (pause on hover/focus + reduced-motion), Web Audio chime & `navigator.vibrate` feedback, and zero-CLS `SkeletonCard`s. | ✔ Production |
| **Dual Theme & CSS Containment** | Light (`#FFFFFF`) and OLED Dark (`#0C0C0C`) themes, `WaveBackground` orbs with `contain: layout style`, and `content-visibility: auto` on off-screen donor cards and FAQ items. | ✔ Production |

---

<div align="center">
  <h2>System & Architecture Diagrams</h2>
</div>

### 1. System Architecture Diagram

```mermaid
flowchart TD
    User["User / Patient / Donor"] --> Browser["Browser (React 19 + Vite 7 SPA)"]
    Browser --> SW["Service Worker (public/sw.js + offline-assets.js)"]
    Browser --> Router["React Router v7 (App.jsx + React.lazy + RouteErrorBoundary)"]

    Router --> Pages["Page Modules (src/pages/)"]
    Pages --> Home["HomePage (WebSite JSON-LD + StatsBar)"]
    Pages --> Donors["DonorsPage (Filters + URL Sync + SearchResultsPage JSON-LD)"]
    Pages --> Become["BecomeDonorPage (Validation + WebPage JSON-LD)"]
    Pages --> How["HowItWorksPage (EligibilityCheck + FAQPage JSON-LD)"]
    Pages --> About["AboutPage (Organization JSON-LD)"]
    Pages --> NotFound["NotFoundPage (404 + noindex)"]

    Pages --> Context["DonorContext (src/context/DonorContext.jsx)"]
    Context --> Storage["Browser Storage (localStorage / sessionStorage)"]
    Context --> API["Mock Donor API (jsonplaceholder.typicode.com/users)"]
    Context --> ToastBus["Toast Event Bus (src/utils/toast.js)"]
    Pages --> Prefetch["Route Prefetcher (src/utils/routePrefetch.js)"]
    Browser --> Vercel["Vercel Edge (vercel.json SPA Rewrites + Immutable Cache)"]
```

### 2. Component & State Data-Flow Diagram

```mermaid
flowchart LR
    API["JSONPlaceholder /users"] -->|"fetch + AbortController"| Provider["DonorProvider"]
    LS["localStorage (hema-saved-donors)"] <-->|"try/catch sync"| Provider
    Provider -->|"memoized context + refs"| DonorsPage["DonorsPage"]
    Provider -->|"addDonor()"| BecomeDonor["BecomeDonorPage"]
    DonorsPage -->|"URL ?group=&city=&avail="| URLSync["useSearchParams"]
    DonorsPage -->|"150ms useDebounce"| Filter["Filter + Sort + Compatibility Pipeline"]
    Filter -->|"stable props"| Card["React.memo(DonorCard)"]
    Card -->|"onViewDetails"| Modal["DonorModal (Focus Trap + Print + Share)"]
    Card -->|"onRequest / onCancel"| Provider
    Provider -->|"chime + toast"| Toast["ToastContainer"]
```

### 3. Feature Implementation Matrix

| Feature | Primary Source | Unit / Regression Tests |
| :--- | :--- | :--- |
| **App Shell, Lazy Routes & Theme** | [`src/App.jsx`](src/App.jsx) | [`tests/app-route-lazy.test.mjs`](tests/app-route-lazy.test.mjs) |
| **Donor State & Shortlist Persistence** | [`src/context/DonorContext.jsx`](src/context/DonorContext.jsx) | [`tests/donor-context.test.mjs`](tests/donor-context.test.mjs), [`tests/saved-donors.test.mjs`](tests/saved-donors.test.mjs) |
| **Donor Directory & Filters** | [`src/pages/DonorsPage.jsx`](src/pages/DonorsPage.jsx) | [`src/utils/donors-filter.test.mjs`](src/utils/donors-filter.test.mjs), [`tests/donors-active-filter-chips.test.mjs`](tests/donors-active-filter-chips.test.mjs), [`tests/donors-sort-selector.test.mjs`](tests/donors-sort-selector.test.mjs) |
| **Filter-Aware Meta & Canonical URL** | [`src/utils/donorsMeta.js`](src/utils/donorsMeta.js), [`src/hooks/useCanonicalUrl.js`](src/hooks/useCanonicalUrl.js) | [`tests/donors-meta.test.mjs`](tests/donors-meta.test.mjs), [`tests/canonical-url.test.mjs`](tests/canonical-url.test.mjs) |
| **Social Meta & Document Title** | [`src/hooks/useDocumentTitle.js`](src/hooks/useDocumentTitle.js) | [`tests/document-title-social.test.mjs`](tests/document-title-social.test.mjs) |
| **Schema.org JSON-LD** | [`src/utils/structuredData.js`](src/utils/structuredData.js), [`src/utils/faqSchema.js`](src/utils/faqSchema.js) | [`tests/structured-data.test.mjs`](tests/structured-data.test.mjs), [`tests/faq-schema.test.mjs`](tests/faq-schema.test.mjs) |
| **Blood Compatibility & Hints** | [`src/utils/compatibility.js`](src/utils/compatibility.js), [`src/components/CompatibilityModal.jsx`](src/components/CompatibilityModal.jsx) | [`tests/compatibility-rules.test.mjs`](tests/compatibility-rules.test.mjs), [`tests/compatible-hint.test.mjs`](tests/compatible-hint.test.mjs), [`tests/compatibility-modal-a11y.test.mjs`](tests/compatibility-modal-a11y.test.mjs) |
| **Donor Card & Web Share** | [`src/components/DonorCard.jsx`](src/components/DonorCard.jsx), [`src/utils/shareBloodRequest.js`](src/utils/shareBloodRequest.js) | [`tests/donor-card-accessibility.test.mjs`](tests/donor-card-accessibility.test.mjs), [`tests/share-blood-request.test.mjs`](tests/share-blood-request.test.mjs) |
| **Registration & Reset Form** | [`src/pages/BecomeDonorPage.jsx`](src/pages/BecomeDonorPage.jsx), [`src/utils/donorValidation.js`](src/utils/donorValidation.js) | [`tests/donor-validation.test.mjs`](tests/donor-validation.test.mjs), [`tests/become-donor-reset.test.mjs`](tests/become-donor-reset.test.mjs) |
| **Eligibility & FAQ Accordion** | [`src/components/EligibilityCheck.jsx`](src/components/EligibilityCheck.jsx), [`src/utils/faqToggles.js`](src/utils/faqToggles.js) | [`tests/eligibility-check.test.mjs`](tests/eligibility-check.test.mjs), [`tests/eligibility-next-date.test.mjs`](tests/eligibility-next-date.test.mjs), [`tests/faq-single-open.test.mjs`](tests/faq-single-open.test.mjs) |
| **i18n & Route Prefetching** | [`src/utils/translations.js`](src/utils/translations.js), [`src/utils/routePrefetch.js`](src/utils/routePrefetch.js) | [`src/utils/translations.test.mjs`](src/utils/translations.test.mjs), [`tests/route-prefetch.test.mjs`](tests/route-prefetch.test.mjs) |
| **Search Shortcuts & Debounce** | [`src/utils/searchShortcut.js`](src/utils/searchShortcut.js), [`src/hooks/useDebounce.js`](src/hooks/useDebounce.js) | [`tests/search-shortcut-helpers.test.mjs`](tests/search-shortcut-helpers.test.mjs), [`tests/donors-search-shortcut.test.mjs`](tests/donors-search-shortcut.test.mjs), [`tests/use-debounce.test.mjs`](tests/use-debounce.test.mjs) |
| **CSS Containment & Print** | [`src/App.css`](src/App.css) | [`tests/css-containment.test.mjs`](tests/css-containment.test.mjs) |
| **SEO Files, PWA & Security Config** | [`vercel.json`](vercel.json), [`public/manifest.json`](public/manifest.json), [`public/opensearch.xml`](public/opensearch.xml), [`public/sitemap.xml`](public/sitemap.xml), [`public/robots.txt`](public/robots.txt) | [`tests/vercel-config.test.mjs`](tests/vercel-config.test.mjs), [`tests/seo-files.test.mjs`](tests/seo-files.test.mjs), [`tests/pwa-manifest.test.mjs`](tests/pwa-manifest.test.mjs) |
| **Build Chunking** | [`vite.config.js`](vite.config.js) | [`tests/vite-chunking.test.mjs`](tests/vite-chunking.test.mjs) |

---

<div align="center">
  <h2>Project Structure</h2>
</div>

```text
Hema/
├── .github/
│   ├── ISSUE_TEMPLATE/             # bug_report.md, feature_request.md
│   ├── workflows/
│   │   ├── ci.yml                  # Secret scan, link audit, unit tests, ESLint, Vite build
│   │   ├── dependency-audit.yml    # Lockfile health + weekly npm audit
│   │   ├── sync-contributors.yml   # Automated contributor gallery sync
│   │   └── welcome-contributor.yml # Automated welcome comment for first-time PRs
│   ├── CODEOWNERS                  # Repository ownership (@TheVicky1)
│   ├── PULL_REQUEST_TEMPLATE.md    # Standard PR checklist
│   └── dependabot.yml              # Grouped weekly npm & monthly GitHub Actions updates
├── docs/                           # Technical guides, policies & runbooks (22 documents)
├── public/
│   ├── hema-logo.png               # Raster emblem (256x256, apple-touch-icon & OG image)
│   ├── hema-logo.svg               # Scalable vector emblem & favicon
│   ├── .well-known/security.txt    # RFC 9116 vulnerability disclosure metadata
│   ├── manifest.json               # PWA web app manifest with app shortcuts
│   ├── opensearch.xml              # OpenSearch donor directory autodiscovery
│   ├── robots.txt                  # Search crawler directives
│   ├── sitemap.xml                 # Canonical route sitemap with <lastmod> dates
│   └── sw.js                       # Service worker for offline shell caching
├── scripts/
│   ├── check-seo-jsonld.mjs        # JSON-LD validation utility
│   ├── print-stylesheet.test.mjs   # Print stylesheet check
│   └── sync-contributors.mjs       # Paginated GitHub contributor & PR author sync
├── src/
│   ├── assets/                     # Static assets
│   ├── components/                 # BackToTop, CompatibilityModal, DonorCard, DonorModal,
│   │                               # EligibilityCheck, EmergencyBanner, ErrorBoundary, Footer,
│   │                               # HemaLogo, Navbar, ScrollToTop, SkeletonCard, StatsBar,
│   │                               # ToastContainer, WaveBackground
│   ├── context/                    # context.js, DonorContext.jsx, useDonors.js
│   ├── hooks/                      # useCanonicalUrl.js, useDebounce.js, useDocumentTitle.js
│   ├── pages/                      # HomePage, DonorsPage, BecomeDonorPage, HowItWorksPage,
│   │                               # AboutPage, NotFoundPage
│   ├── utils/                      # compatibility, donorCounts, donorsMeta, donorValidation,
│   │                               # faqSchema, faqToggles, feedback, requestedSummary,
│   │                               # routePrefetch, searchShortcut, shareBloodRequest,
│   │                               # structuredData, toast, topCities, translations (+ *.test.mjs)
│   ├── App.css                     # Component styles, print stylesheet, containment & animations
│   ├── App.jsx                     # Router shell, lazy routes, Suspense, RouteErrorBoundary, theme
│   ├── index.css                   # Design tokens (Light & OLED Dark), typography, CSS reset
│   └── main.jsx                    # React 19 mount point & production service worker registration
├── tests/                          # 35 Node built-in unit & regression test suites
├── wiki/                           # 24-chapter GitHub Wiki documentation suite + Home/_Sidebar/_Footer
├── CONTRIBUTORS.md                 # Contributors Hall of Fame & recognition tiers
├── eslint.config.js                # ESLint 9 flat configuration
├── index.html                      # HTML shell, social meta, JSON-LD, theme boot script, fonts
├── package.json                    # Dependencies and npm scripts
├── vercel.json                     # SPA rewrites, immutable /assets/ caching, SEO file headers
└── vite.config.js                  # Vite 7 config + hema-offline-assets PWA manifest plugin
```

---

<div align="center">
  <h2>CI/CD & Quality Gates</h2>
</div>

Every push and pull request targeting `main` is automatically validated by [`ci.yml`](.github/workflows/ci.yml) on **Node.js 20.x**:

1. **Clean Install** (`npm ci`)
2. **Zero-Secret Scan** (`node scratch/secret-scan.mjs`)
3. **Markdown Relative Link Audit** (`node scratch/check-links.mjs`)
4. **Unit & Regression Tests** (`npm run test:unit` — Node built-in `node --test`)
5. **ESLint Code Quality** (`npm run lint`)
6. **Vite Production Build** (`npm run build`)

In addition, [`dependency-audit.yml`](.github/workflows/dependency-audit.yml) verifies lockfile synchronization and runs weekly `npm audit --audit-level=high` checks.

---

<div align="center">
  <h2>Technology Stack</h2>
</div>

- **Frontend Library**: [React 19](https://react.dev/) (Hooks, Context, `React.memo`, `React.lazy`, `Suspense`)
- **Build Tool**: [Vite 7](https://vitejs.dev/) (HMR, Rollup chunking, custom PWA `offline-assets.js` bundle plugin)
- **Routing**: [React Router DOM v7](https://reactrouter.com/) (Declarative client-side routing & URL query sync)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Typography**: [Inter](https://fonts.google.com/specimen/Inter)
- **Styling**: Native CSS Design Tokens with custom properties (zero CSS-in-JS runtime overhead)
- **Testing & Quality**: Node.js built-in `node --test` + `esbuild`, [ESLint 9](https://eslint.org/) Flat Config
- **Hosting**: [Vercel](https://vercel.com/) with SPA rewrites and immutable asset caching (`vercel.json`)

---

<div align="center">
  <h2>Documentation</h2>
</div>

Comprehensive technical specifications, guides, and runbooks are maintained in [`docs/`](docs/) and our [GitHub Wiki](https://github.com/TheVicky1/Hema/wiki):

| Document | Purpose |
| :--- | :--- |
| 📖 [**Contributing Guide**](docs/CONTRIBUTING.md) | Standard developer workflow, code style, and PR standards |
| 🚀 [**Beginner's Contribution Guide**](docs/CONTRIBUTING-BEGINNERS.md) | Step-by-step zero-to-PR walkthrough for newcomers |
| 🏗️ [**Architecture Guide**](docs/ARCHITECTURE.md) | React component tree, state patterns, and data flow |
| 🎨 [**Design System**](docs/DESIGN_SYSTEM.md) | Crimson color palette, wave background specs, and tokens |
| ♿ [**Accessibility Guide**](docs/ACCESSIBILITY.md) | WCAG 2.1 AA checklists, focus management, and reduced motion |
| 💻 [**Developer Guide**](docs/DEVELOPMENT.md) | Local environment setup and npm scripts |
| 🌿 [**Git Workflow**](docs/GIT_WORKFLOW.md) | Conventional Commits, branch hygiene, and safety rules |
| 🚦 [**CI Pipeline**](docs/CI_PIPELINE.md) | Automated quality gates and local pre-PR verification |
| 🗺️ [**Product Roadmap**](docs/ROADMAP.md) | Verified implementation status and future milestones |
| 🔧 [**Troubleshooting**](docs/TROUBLESHOOTING.md) | Practical fixes for common setup, build, and Git roadblocks |
| ❓ [**Frequently Asked Questions**](docs/FAQ.md) | Common development and contribution questions |
| 🔒 [**Security Policy**](docs/SECURITY.md) | Responsible disclosure and client-side data hygiene checklist |
| 📚 [**HEMA Documentation Wiki**](https://github.com/TheVicky1/Hema/wiki) | Exhaustive 24-chapter technical, domain, and operational wiki |

---

<div align="center">
  <h2>Open Source & Contributing</h2>
</div>

HEMA is free, open-source humanitarian software built by developers who believe that no life should be lost because a blood donor could not be located in time. We actively welcome contributions from developers, designers, writers, and students of all experience levels!

- 📖 [**Contributing Guide**](docs/CONTRIBUTING.md) — Workflow, branching, and PR policies
- 🚀 [**Beginner's Contribution Guide**](docs/CONTRIBUTING-BEGINNERS.md) — Step-by-step zero-to-PR walkthrough
- 🎯 [**Curated Good First Issues**](https://github.com/TheVicky1/Hema/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) — Self-contained micro-tasks
- 🔧 [**Troubleshooting Guide**](docs/TROUBLESHOOTING.md) — Solutions for common local setup and build issues
- 💬 [**Community Discussions**](https://github.com/TheVicky1/Hema/discussions) — Feature ideas, Q&A, and collaboration

---

<div align="center">
  <h2>Contributors & Community</h2>
</div>

HEMA is built with care by an open-source community dedicated to saving lives through high-craft software engineering.

<!-- CONTRIBUTORS-START -->
<div align="center">

[![Contributors Count](https://img.shields.io/badge/Contributors-29-E11D48?style=for-the-badge&logo=github&logoColor=white)](https://github.com/TheVicky1/Hema/graphs/contributors)

<table>
  <tbody>
    <tr>
      <td align="center">
        <a href="https://github.com/TheVicky1">
          <img src="https://avatars.githubusercontent.com/u/224829651?v=4&s=128" width="64px;" alt="@TheVicky1" style="border-radius: 50%;" /><br />
          <sub><b>@TheVicky1</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/Ryuto-dev">
          <img src="https://avatars.githubusercontent.com/u/135297197?v=4&s=128" width="64px;" alt="@Ryuto-dev" style="border-radius: 50%;" /><br />
          <sub><b>@Ryuto-dev</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/jay23606">
          <img src="https://avatars.githubusercontent.com/u/4602056?v=4&s=128" width="64px;" alt="@jay23606" style="border-radius: 50%;" /><br />
          <sub><b>@jay23606</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/mamoun123121314">
          <img src="https://avatars.githubusercontent.com/u/208660173?v=4&s=128" width="64px;" alt="@mamoun123121314" style="border-radius: 50%;" /><br />
          <sub><b>@mamoun123121314</b></sub>
        </a>
      </td>
    </tr>
    <tr>
      <td align="center">
        <a href="https://github.com/RaV-u">
          <img src="https://avatars.githubusercontent.com/u/165079292?v=4&s=128" width="64px;" alt="@RaV-u" style="border-radius: 50%;" /><br />
          <sub><b>@RaV-u</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/flaviomartil">
          <img src="https://avatars.githubusercontent.com/u/60192455?v=4&s=128" width="64px;" alt="@flaviomartil" style="border-radius: 50%;" /><br />
          <sub><b>@flaviomartil</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/Aaditya1305">
          <img src="https://avatars.githubusercontent.com/u/165294799?v=4&s=128" width="64px;" alt="@Aaditya1305" style="border-radius: 50%;" /><br />
          <sub><b>@Aaditya1305</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/janrakete">
          <img src="https://avatars.githubusercontent.com/u/69349628?v=4&s=128" width="64px;" alt="@janrakete" style="border-radius: 50%;" /><br />
          <sub><b>@janrakete</b></sub>
        </a>
      </td>
    </tr>
    <tr>
      <td align="center">
        <a href="https://github.com/agenticsymphony-tech">
          <img src="https://avatars.githubusercontent.com/u/326739730?v=4&s=128" width="64px;" alt="@agenticsymphony-tech" style="border-radius: 50%;" /><br />
          <sub><b>@agenticsymphony-tech</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/victorhobdev">
          <img src="https://avatars.githubusercontent.com/u/214196026?v=4&s=128" width="64px;" alt="@victorhobdev" style="border-radius: 50%;" /><br />
          <sub><b>@victorhobdev</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/TariQMah">
          <img src="https://avatars.githubusercontent.com/u/21140774?v=4&s=128" width="64px;" alt="@TariQMah" style="border-radius: 50%;" /><br />
          <sub><b>@TariQMah</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/kashyapbhesdadia">
          <img src="https://avatars.githubusercontent.com/u/342255432?v=4&s=128" width="64px;" alt="@kashyapbhesdadia" style="border-radius: 50%;" /><br />
          <sub><b>@kashyapbhesdadia</b></sub>
        </a>
      </td>
    </tr>
    <tr>
      <td align="center">
        <a href="https://github.com/biplabmahato">
          <img src="https://avatars.githubusercontent.com/u/142665674?v=4&s=128" width="64px;" alt="@biplabmahato" style="border-radius: 50%;" /><br />
          <sub><b>@biplabmahato</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/ysaisathwik">
          <img src="https://avatars.githubusercontent.com/u/172462034?v=4&s=128" width="64px;" alt="@ysaisathwik" style="border-radius: 50%;" /><br />
          <sub><b>@ysaisathwik</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/milena0hening">
          <img src="https://avatars.githubusercontent.com/u/185700866?v=4&s=128" width="64px;" alt="@milena0hening" style="border-radius: 50%;" /><br />
          <sub><b>@milena0hening</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/katyayni241">
          <img src="https://avatars.githubusercontent.com/u/178149719?v=4&s=128" width="64px;" alt="@katyayni241" style="border-radius: 50%;" /><br />
          <sub><b>@katyayni241</b></sub>
        </a>
      </td>
    </tr>
    <tr>
      <td align="center">
        <a href="https://github.com/shazeus">
          <img src="https://avatars.githubusercontent.com/u/82624080?v=4&s=128" width="64px;" alt="@shazeus" style="border-radius: 50%;" /><br />
          <sub><b>@shazeus</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/sahil-dev28">
          <img src="https://avatars.githubusercontent.com/u/264102740?v=4&s=128" width="64px;" alt="@sahil-dev28" style="border-radius: 50%;" /><br />
          <sub><b>@sahil-dev28</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/RupeshMaster">
          <img src="https://avatars.githubusercontent.com/u/214674439?v=4&s=128" width="64px;" alt="@RupeshMaster" style="border-radius: 50%;" /><br />
          <sub><b>@RupeshMaster</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/rishav-raj-genx">
          <img src="https://avatars.githubusercontent.com/u/258543216?v=4&s=128" width="64px;" alt="@rishav-raj-genx" style="border-radius: 50%;" /><br />
          <sub><b>@rishav-raj-genx</b></sub>
        </a>
      </td>
    </tr>
    <tr>
      <td align="center">
        <a href="https://github.com/pavan26r">
          <img src="https://avatars.githubusercontent.com/u/214843951?v=4&s=128" width="64px;" alt="@pavan26r" style="border-radius: 50%;" /><br />
          <sub><b>@pavan26r</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/sahifmohammad12">
          <img src="https://avatars.githubusercontent.com/u/182067522?v=4&s=128" width="64px;" alt="@sahifmohammad12" style="border-radius: 50%;" /><br />
          <sub><b>@sahifmohammad12</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/CodedStars-hub">
          <img src="https://avatars.githubusercontent.com/u/263659101?v=4&s=128" width="64px;" alt="@CodedStars-hub" style="border-radius: 50%;" /><br />
          <sub><b>@CodedStars-hub</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/gopalrajlohiya11-ui">
          <img src="https://avatars.githubusercontent.com/u/251212121?v=4&s=128" width="64px;" alt="@gopalrajlohiya11-ui" style="border-radius: 50%;" /><br />
          <sub><b>@gopalrajlohiya11-ui</b></sub>
        </a>
      </td>
    </tr>
    <tr>
      <td align="center">
        <a href="https://github.com/kalidatuna">
          <img src="https://avatars.githubusercontent.com/u/216437718?v=4&s=128" width="64px;" alt="@kalidatuna" style="border-radius: 50%;" /><br />
          <sub><b>@kalidatuna</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/crisrocha24">
          <img src="https://avatars.githubusercontent.com/u/226925984?v=4&s=128" width="64px;" alt="@crisrocha24" style="border-radius: 50%;" /><br />
          <sub><b>@crisrocha24</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/amanjain31">
          <img src="https://avatars.githubusercontent.com/u/282011664?v=4&s=128" width="64px;" alt="@amanjain31" style="border-radius: 50%;" /><br />
          <sub><b>@amanjain31</b></sub>
        </a>
      </td>
      <td align="center">
        <a href="https://github.com/karabarez">
          <img src="https://avatars.githubusercontent.com/u/189352668?v=4&s=128" width="64px;" alt="@karabarez" style="border-radius: 50%;" /><br />
          <sub><b>@karabarez</b></sub>
        </a>
      </td>
    </tr>
    <tr>
      <td align="center">
        <a href="https://github.com/epangar">
          <img src="https://avatars.githubusercontent.com/u/27685802?v=4&s=128" width="64px;" alt="@epangar" style="border-radius: 50%;" /><br />
          <sub><b>@epangar</b></sub>
        </a>
      </td>
    </tr>
  </tbody>
</table>

*A huge thank you to all 29 active contributors who have helped build the HEMA platform!*

</div>
<!-- CONTRIBUTORS-END -->

<div align="center">

👉 [**View all contributors on GitHub**](https://github.com/TheVicky1/Hema/graphs/contributors) • [**Contributors Hall of Fame**](CONTRIBUTORS.md)

</div>

---

<div align="center">

**Search. Connect. Save Lives. Repeat.**

[⬆ Back to top](#top)

</div>
