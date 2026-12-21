<div align="center">
  <a href="https://myhema.vercel.app/">
    <img src="https://raw.githubusercontent.com/TheVicky1/Hema/main/public/hema-logo.png" alt="HEMA - Open Source Community Blood Donor Finder Logo" width="96" height="96" />
  </a>
  <h1>HEMA - Community Blood Donor Finder Wiki</h1>
  <p>
    <strong>Connecting Lifesavers with Those in Critical Need.</strong><br />
    Production documentation for the open-source emergency blood donor discovery web application built with <strong>React 19</strong>, <strong>Vite 7</strong>, and <strong>React Router v7</strong>.
  </p>
  <p>
    <a href="https://myhema.vercel.app/"><img src="https://img.shields.io/badge/LIVE-MYHEMA.VERCEL-E11D48?style=for-the-badge&logo=vercel&logoColor=white" alt="Live App" height="26" /></a>
    <a href="https://github.com/TheVicky1/Hema/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/TheVicky1/Hema/ci.yml?branch=main&style=for-the-badge&logo=github&label=CI" alt="Continuous Integration" height="26" /></a>
    <a href="https://github.com/TheVicky1/Hema/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22"><img src="https://img.shields.io/github/issues/TheVicky1/Hema/good%20first%20issue?style=for-the-badge&color=8B5CF6&label=ISSUES" alt="Good First Issues" height="26" /></a>
    <a href="https://github.com/TheVicky1/Hema/graphs/contributors"><img src="https://img.shields.io/github/contributors/TheVicky1/Hema?style=for-the-badge&color=EAB308&label=CONTRIBUTORS" alt="Contributors" height="26" /></a>
    <br />
    <a href="https://react.dev"><img src="https://img.shields.io/badge/REACT-19.2-111827?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" height="26" /></a>
    <a href="https://vite.dev"><img src="https://img.shields.io/badge/VITE-7.3-111827?style=for-the-badge&logo=vite&logoColor=646CFF" alt="Vite 7" height="26" /></a>
    <a href="https://reactrouter.com"><img src="https://img.shields.io/badge/ROUTER-V7-111827?style=for-the-badge&logo=reactrouter&logoColor=CA4245" alt="React Router v7" height="26" /></a>
    <a href="https://nodejs.org"><img src="https://img.shields.io/badge/NODE-20%2B-111827?style=for-the-badge&logo=nodedotjs&logoColor=339933" alt="Node.js 20+" height="26" /></a>
    <a href="https://lucide.dev"><img src="https://img.shields.io/badge/LUCIDE-ICONS-111827?style=for-the-badge&logo=lucide&logoColor=F56565" alt="Lucide Icons" height="26" /></a>
  </p>
  <p>
    <a href="https://myhema.vercel.app/">Live Demo</a> &middot;
    <a href="11-Development">Quick Start</a> &middot;
    <a href="02-Features">Core Features</a> &middot;
    <a href="03-Architecture">Architecture</a> &middot;
    <a href="https://github.com/TheVicky1/Hema/labels/good%20first%20issue">Good First Issues</a> &middot;
    <a href="21-FAQ">FAQ</a>
  </p>
</div>

---

## ⚡ What is HEMA?

**HEMA** is a fast, accessible, open-source **blood donor finder** web application built to eliminate friction during urgent blood matching. It combines zero-account blood group and city filtering, ABO/Rh compatibility matching, keyboard-first navigation, persistent shortlists, and WCAG 2.1 AA accessibility in a lightweight, zero-database **React 19 + Vite 7** architecture.

```mermaid
graph TD
    A[Emergency Blood Seeker] --> B[Filter by Blood Group, Compatibility & City]
    B --> C[URL-Synced Search & Saved Shortlist]
    C --> D{Donor Available?}
    D -->|Yes| E[Inspect Modal / Send Request]
    D -->|No| F[Enable Include Compatible Match]
    E --> G[Instant Toast Confirmation & Status Update]
```

---

## 🎯 Why HEMA Exists

- **Zero-Barrier Discovery:** Search compatible blood donors immediately without mandatory login walls.
- **ABO / Rh Compatibility Engine:** Expand searches automatically to medically compatible donor blood groups (`O-`, `O+`, `A-`, `A+`, `B-`, `B+`, `AB-`, `AB+`).
- **Privacy-First Design:** Client-side cards and modals omit personal phone numbers and email addresses from public display.
- **Accessibility & Speed:** Route-based `React.lazy` code splitting, `ErrorBoundary` resilience, keyboard focus traps, `Ctrl+K` / `/` search shortcuts, and OLED Dark mode (`#0C0C0C`).
- **Contributor-Friendly Open Source:** Well-structured modular components, Node 20 built-in unit tests (`npm run test:unit`), automated CI quality gates, and curated `good first issue` tasks.

---

## ✨ Production Modules & Capabilities

| Module | Core Capability | Technical Highlight |
| :--- | :--- | :--- |
| 🧭 **Command Navigation** | 72px header, active underline, clickable live donor pill, theme toggle | Responsive mobile drawer with `Escape` & scroll lock |
| 🩸 **Donor Directory** | Blood group pills with live counts, city search, `Available` / `Requested` / `Saved` filters | URL query sync (`?group=&city=&avail=`), debounced search, `Ctrl+K` / `/` shortcut |
| 🔖 **Saved Shortlist** | Bookmark urgent donors across browser reloads | `localStorage`-persisted `savedIds` with restricted-storage safety |
| 🪟 **Accessible Modals** | `DonorModal` & `CompatibilityModal` with `Find Compatible Donors` CTA | Full `Tab` / `Shift+Tab` focus trap & trigger focus restoration |
| 📝 **Donor Registration** | Self-service onboarding form with eligibility check | `aria-invalid`, `aria-describedby`, and auto-focus on first invalid input |
| ✅ **Eligibility Quick-Check** | 4-step interactive readiness checklist on How It Works | `fieldset` / `legend` semantics with `aria-live="polite"` feedback |
| 🛡️ **Resilience & Safety** | App-wide `ErrorBoundary`, chunk-failure boundary, and `EmergencyBanner` | Branded recovery UI + emergency helpline guidance (`108` / `112` / `911`) |
| 🔔 **Interactive Toasts** | Auto-dismissing notifications with synced progress bar | Hover-to-pause timer with `prefers-reduced-motion` support |
| 🔍 **Technical SEO** | Per-route `<title>` & meta descriptions, `robots.txt`, `sitemap.xml`, `noindex` 404 | Schema.org `WebApplication` JSON-LD + Open Graph / Twitter Cards |
| ⚡ **Code Splitting & QA** | `React.lazy` route chunks + 46 Node built-in unit tests | GitHub Actions CI (`secret-scan`, `check-links`, `test:unit`, `lint`, `build`) |

---

## 📚 Complete Wiki Chapters

### 🌱 Start Here
- [01. Product Overview & Humanitarian Vision](01-Product-Overview)
- [02. Platform Features & Capabilities](02-Features)
- [03. System Architecture & Data Flow](03-Architecture)
- [04. Codebase Tour & Directory Map](04-Codebase-Tour)

### 🩸 Domain, State & Security
- [05. Domain Model & Blood Compatibility Matrix](05-Domain-Model)
- [06. State Management & Context Architecture](06-State-Management)
- [07. Security, Privacy & Data Hygiene](07-Security-and-Privacy)
- [08. Search, Filtering & Geolocation Concepts](08-Geolocation-and-Search)

### 🎨 Design System & UX
- [09. Design System, Light & OLED Dark Tokens](09-Design-System)
- [10. Atmospheric Wave Engine](10-Atmospheric-Wave-Engine)
- [23. User Flows, Accessibility & UX](23-User-Flows-and-UX)

### 🛠️ Engineering, Testing & Operations
- [11. Local Development Guide](11-Development)
- [12. Testing & Quality Assurance Matrix](12-Testing-and-QA)
- [13. CI/CD Pipelines & GitHub Actions](13-CI-CD)
- [14. Production Deployment (Vercel SPA)](14-Deployment)
- [22. Performance & Core Web Vitals](22-Performance-Optimization)
- [20. Troubleshooting Guide](20-Troubleshooting)

### 🤝 Community, Governance & Roadmap
- [15. Open Source Contributing Guide](15-Contributing)
- [16. Contributor Journey & Good First Issues](16-Contributor-Journey)
- [17. GitHub Community & Recognition](17-GitHub-Community)
- [18. Project Roadmap](18-Roadmap)
- [19. Releases & Changelog](19-Releases)
- [21. Frequently Asked Questions (FAQ)](21-FAQ)
- [24. Maintainer Runbook](24-Maintainer-Runbook)

---

**Keywords:** open source blood donor finder, React 19 blood bank web app, Vite 7 healthcare frontend, React Router v7 SPA, WCAG 2.1 accessibility, ABO blood compatibility tool, Node.js built-in test runner, hacktoberfest, good first issue, beginner friendly open source.
