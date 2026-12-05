# YASHWAL PHARMACEUTICAL PRIVATE LIMITED — Corporate & B2B Website

Static, responsive 12-section corporate website for **YASHWAL PHARMACEUTICAL PRIVATE LIMITED** (`Aurangabad, Bihar 824102`), featuring an interactive 3D pharmaceutical stage, GSAP + ScrollTrigger animations, filterable product catalogue, WhatsApp integration, and B2B inquiry workflow.

## Project Structure

- `index.html` — All 12 corporate sections, SEO meta tags, structured JSON-LD schema, and quick-inspect modal.
- `css/styles.css` — Warm-clinical design system (`#F85E00` orange-amber gradient, `#000D33` deep navy, `#FFFFFF` / `#FFF6EF` surfaces).
- `js/app.js` — Loads `data/formulations.json`, manages filters/search, specification modal, form validation, and WhatsApp dispatch.
- `js/scene3d.js` — Self-contained interactive 3D canvas stage (Capsules, Tablets, Molecular Matrix) and 3D card tilt.
- `js/animations.js` — Local GSAP + ScrollTrigger entrance, scroll, filter, and modal transitions (`js/vendor/`).
- `data/formulations.json` — Modular JSON formulation catalog; edit or add entries here to update the product list.
- `assets/` — Official Yashwal Pharmaceutical emblem, wordmark, and full logo PNGs.
- `netlify.toml`, `vercel.json`, `robots.txt`, `404.html` — Production hosting configs for Netlify / Vercel.

## Pre-Launch Checklist

1. Replace `[Insert Official Email]` in `index.html` with your official email address.
2. Add your real Instagram, Facebook, and LinkedIn URLs in the footer of `index.html`.
3. Update or expand products in `data/formulations.json`.

## Deployment & Custom Domain Guide

### Option A: Deploy via Netlify (matches `yashwal-services.netlify.app`)
1. Go to [Netlify](https://app.netlify.com/) → **Add new site** → **Deploy manually** and drag & drop the `d:\yashwal` folder (or connect a Git repository).
2. In Netlify Site Settings → **Domain management** → **Add a domain** → enter your domain (e.g., `yourdomain.com`).
3. Update DNS at your domain registrar (GoDaddy / Namecheap / Hostinger / Cloudflare):
   - **Option 1 (Recommended — Netlify DNS)**: Point your domain's nameservers to the 4 Netlify nameservers shown in Netlify.
   - **Option 2 (External DNS)**:
     - Root domain (`@`) → `A` record pointing to `75.2.60.5`
     - `www` subdomain → `CNAME` record pointing to `<your-site>.netlify.app`
4. Netlify automatically provisions free HTTPS/SSL once DNS propagates.

### Option B: Deploy via Vercel CLI (already installed on this system)
```powershell
cd d:\yashwal
vercel login
vercel --prod
```
Then add your custom domain in the Vercel dashboard → **Project Settings → Domains** and follow the `A` / `CNAME` DNS records shown.
