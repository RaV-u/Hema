# Production Deployment Runbook

HEMA is deployed to Vercel with automated CI/CD previews on every pull request.

---

## 🚀 Production Deployment Commands

```bash
# Generate optimized production build
npm run build

# Preview build locally
npm run preview
```

- **Production Domain**: [https://hema-blood.vercel.app](https://hema-blood.vercel.app)

---

## ⚙️ Vercel Edge Configuration (`vercel.json`)

- **SPA Rewrites**: Routes all client-side paths (`/(.*)`) to `/index.html` so deep links resolve cleanly.
- **Immutable Asset Caching**: Sets `Cache-Control: public, max-age=31536000, immutable` on `/assets/(.*)`.
- **Security & SEO Headers**: Applies `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: strict-origin-when-cross-origin` globally, plus dedicated `Content-Type` and `Cache-Control` headers for `/robots.txt`, `/sitemap.xml`, and `/.well-known/security.txt`.
