# `site/` — the deployable website

This directory **is** the published site. It's plain HTML + CSS + JS: no build step, no
dependencies, no external requests. Publish **this folder** as the site root on any static host,
or deploy it with GitHub Pages via [`../.github/workflows/pages.yml`](../.github/workflows/pages.yml).

## Preview

```sh
node ../scripts/serve.mjs --root .      # http://localhost:4321
python -m http.server -d . 8000         # any static server works
# or open index.html directly
```

## Structure

```text
site/
├── index.html            # the page (Greek default + English; all content inline; JSON-LD)
├── 404.html              # custom 404 (works on project pages & custom domains)
├── favicon.svg
├── site.webmanifest      # PWA manifest
├── robots.txt
├── sitemap.xml           # canonical URL for search engines
├── .nojekyll             # GitHub Pages: don't run Jekyll
├── _headers              # security/cache headers for Netlify/Cloudflare (ignored by Pages)
└── assets/
    ├── css/styles.css    # all styling; CSS custom properties; print + reduced-motion + a11y
    ├── js/app.js         # dependency-free: language, search, filters, print, contact, back-to-top
    ├── img/              # logo.png, logo-660.webp, og-cover.jpg, business-card.jpg, contact-logo.jpg,
    │                     # apple-touch-icon.png, kya-28425-2008-preview.webp, fek-2604-b-preview.webp
    └── docs/             # bundled PDFs (KYA 28425/2008, ΦΕΚ 2604/Β)
```

## URLs

- Root-absolute asset URLs are intentionally avoided; everything is relative to the page, so the
  site works at `/`, at `/elevator-faq/`, and on custom domains without changes.
- Deep links: `#<category-id>`, `#qa-<id>`, `#main`, `#related-docs`, `#epikoinonia`.
- Language: `?` not used; choice persists in `localStorage['faq-lang']`. Default `el`.
- The canonical URL, `og:url`, and sitemap are pinned to the GitHub Pages deployment:
  `https://antbastakis-bit.github.io/elevator-faq/`. Update them together if the site moves to a
  custom domain.

## Search engines

`robots.txt` and `sitemap.xml` are ready. After the first deploy, add the site as a URL-prefix
property in Google Search Console (HTML meta tag or verification file), then submit
`https://antbastakis-bit.github.io/elevator-faq/sitemap.xml` and request indexing for the homepage.

## Privacy & safety

No cookies, no third-party scripts/images, no analytics. The footer total is served by our own
Cloudflare Worker (`../counter/`); it stores no IP addresses (only a day-scoped salted hash) and
sets no cookies. Contact form = `mailto:` + clipboard, never submitted. `localStorage` is wrapped
in `try/catch`. See `../DESIGN.md` / `../PRODUCT.md`.
