# Elevator FAQ — Ανελκυστήρες · Ερωτήσεις & Απαντήσεις

A bilingual (Greek / English), **zero-build static website** of elevator questions & answers
for owners, managers and maintenance technicians in Greece. The content is grounded in
**Joint Ministerial Decision (KYA) 28425/2008 (Government Gazette 2604/Β)** as amended,
and links the original PDFs. It is written by **Αντώνης Μπαστάκης (Antonis Bastakis)**,
Dipl. Mechanical Engineer / elevator inspector.

The published site lives in **`site/`**. There is no framework and no build step — every
page is plain HTML/CSS/JS. See [`site/README.md`](site/README.md) for the site itself.

---

## Quick start

```sh
git clone https://github.com/<you>/elevator-faq.git
cd elevator-faq
# no dependencies to install
```

**Preview locally** (any static server works; a tiny zero-dependency one is included):

```sh
node scripts/serve.mjs          # http://localhost:4321  (serves site/)
# or
python -m http.server -d site   # http://localhost:8000
# or just open site/index.html in a browser
```

> [!TIP]
> Opening `site/index.html` directly with `file://` works. `node scripts/serve.mjs` is
> only needed for clean URLs, correct MIME types and the `404.html` page.

**Deploy** (pick one):

- **GitHub Pages** — push to `main`. [`.github/workflows/pages.yml`](.github/workflows/pages.yml)
  builds nothing and publishes `site/`. Then enable **Settings → Pages → Source: GitHub Actions**.
- **Any static host** (Netlify, Vercel, Cloudflare Pages, S3, nginx…) — publish directory
  **`site`**, no build command. `site/_headers` adds security headers on hosts that read it.
- **Single binary** — `node scripts/serve.mjs` behind any reverse proxy, or copy `site/` anywhere.

See [Deployment](#deployment).

---

## Features

- **62 questions** across 10 categories, collapsible `<details>` answers, per-question deep links
  (`#qa-…`, `#category`).
- **Greek / English** toggle; honours browser language preference fallback, remembers choice in
  `localStorage`, switches `<html lang>`, meta description and image alt text, prints in the active
  language. Content defaults to Greek and still reads without JavaScript.
- **Instant search** (`/` to focus, `Esc` to clear) over both languages with accent-insensitive
  Greek matching; category filter chips; result count state; "no results" message.
- **Expand all / collapse all**, **print** (print stylesheet + auto-expand), back-to-top, keyboard
  focus management, skip link, `prefers-reduced-motion`.
- **Accessible**: semantic landmarks, labelled controls, `aria-pressed`, `aria-live`, `lang`
  attributes on bilingual spans, focus-visible styling, `role="status"`, alt text, `noscript`-safe.
- **SEO**: canonical URL, per-page title/description, Open Graph + Twitter, `theme-color`,
  JSON-LD `WebSite`, `sitemap.xml`, `robots.txt`, `favicon.svg`, `apple-touch-icon`,
  `site.webmanifest`, `404.html`.
- **Privacy**: no cookies, no third-party tracking, no external scripts/images. The contact form
  does **not** send data to any server — it offers a `mailto:` for the visitor's own mail client,
  an optional user-clicked Gmail compose link, and copies the message automatically on submit
  (with a manual fallback). The footer total is served by our **own** Cloudflare Worker
  ([`counter/`](counter/)): it sets no cookies and stores no IP addresses (a salted, day-scoped
  hash is used once per visitor per day).
- **Related documents**: bundled PDFs (KYA 28425/2008, ΦΕΚ 2604/Β) in `site/assets/docs/`.
- **Repo hygiene**: `README`, `CONTRIBUTING`, `AGENTS.md`, `PRODUCT.md`, `DESIGN.md`, `LICENSE`,
  `.editorconfig`, `.gitattributes`, `.gitignore`, link checker, CI + Pages workflows.
- **[Impeccable](https://impeccable.style)** design skill vendored in
  `.opencode/skills/impeccable` and auto-loaded by [OpenCode](https://opencode.ai/docs/skills);
  `/impeccable` command provided. See [`.opencode/`](#opencode-and-impeccable).

---

## Project layout

```text
.
├── .github/
│   ├── workflows/
│   │   ├── pages.yml         # GitHub Pages deploy (publishes site/)
│   │   └── ci.yml            # link/reference check on push & PR
│   └── …
├── .opencode/
│   ├── commands/impeccable.md   # /impeccable command
│   └── skills/impeccable/       # vendored Impeccable skill (Apache-2.0)
├── counter/                  # Cloudflare Worker for the total visit counter
│   ├── worker.js             # Durable Object + CORS + daily salted hash
│   ├── wrangler.toml
│   └── README.md             # deploy / reset / privacy notes
├── scripts/
│   ├── serve.mjs             # zero-dependency static server
│   └── check-links.mjs       # verifies every local href/src resolves
├── site/                     # ← the deployable website (publish directory)
│   ├── index.html
│   ├── 404.html
│   ├── favicon.svg
│   ├── site.webmanifest
│   ├── robots.txt
│   ├── .nojekyll
│   ├── _headers              # security headers for Netlify/Cloudflare
│   ├── assets/
│   │   ├── css/styles.css
│   │   ├── js/app.js
│   │   ├── img/…             # logo, brand, apple-touch-icon, PDF previews
│   │   └── docs/….pdf
│   └── README.md
├── AGENTS.md                 # guidance for AI agents & contributors
├── PRODUCT.md                # Impeccable product context
├── DESIGN.md                 # Impeccable design-system context
├── CONTRIBUTING.md
├── LICENSE
├── package.json
└── README.md
```

---

## Editing content

- All visible copy is inline in [`site/index.html`](site/index.html). There is no CMS or build step.
- **Bilingual parity is required.** Every `<span class="i18n el">…</span>` needs a sibling
  `<span class="i18n en" hidden>…</span>`, and vice versa. See [`AGENTS.md`](AGENTS.md).
- Section/category keys (`data-cat`, `id`) are translated slugs used by search, filters, deep links
  and print; don't rename them without updating links.
- Keep **legal accuracy**: verify claims against KYA 28425/2008 (as amended) and the cited
  articles; bump `Last updated` and the `<time datetime>` when content changes; update the PDFs in
  `site/assets/docs/`. This is informational, **not legal advice**.
- Keep the **design system** in sync in [`DESIGN.md`](DESIGN.md) when you change tokens/components.

---

## Deployment

### GitHub Pages (included)

[`.github/workflows/pages.yml`](.github/workflows/pages.yml) on push to `main`:

1. checkout,
2. `node scripts/check-links.mjs` (fails the build on broken local references),
3. upload `site/` as the Pages artifact,
4. deploy to GitHub Pages (`actions/deploy-pages@v5`, with one automatic retry after 45 s —
   Pages occasionally reports a transient final `deployment_failed` status).

**Enable once:** repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Your site will be at `https://<owner>.github.io/elevator-faq/` (project pages) — relative URLs
work there unchanged; set a custom domain in Settings → Pages if you have one.

If a deploy still fails with **"Deployment failed, try again later."**, that message comes from
GitHub Pages, not from this repo: open the failed run in **Actions → pages** and choose
**Re-run failed jobs** (the artifact from that run is reused). Check
[githubstatus.com](https://www.githubstatus.com/) if it repeats.

### Any static host

Publish directory `site`, no build command, no environment variables. Ensure `.nojekyll`,
`_headers`, `404.html`, `site.webmanifest`, `favicon.svg` are copied. Serve over **HTTPS**.

### Self-host

```sh
node scripts/serve.mjs --root site --port 4321   # or any nginx/Caddy/Apache
```

---

## OpenCode and Impeccable

This repo ships [**Impeccable**](https://impeccable.style) as an [OpenCode](https://opencode.ai)
skill. When you open this project in OpenCode, `.opencode/skills/impeccable/SKILL.md` is
**auto-discovered** — no install needed. The model can invoke it, or you can run `/impeccable …`
(see `.opencode/commands/impeccable.md`) or `@impeccable`.

- Vendored from [github.com/pbakaus/impeccable](https://github.com/pbakaus/impeccable)
  (Apache-2.0); see `.opencode/skills/impeccable/LICENSE` + `NOTICE.md`. Original version `4.12.0`.
- On first use the skill launches a self-contained engine binary
  (`.opencode/skills/impeccable/scripts/impeccable` / `impeccable.cmd`, no Node required) which
  downloads once to `~/.impeccable/bin/`. **Node is not required** for the site; it's only used by
  `npx impeccable` if you prefer the official installer.
- To update the vendored copy, run `npx impeccable update` (then re-commit), or re-pull from
  upstream. Keep `.opencode/skills/impeccable/scripts/VERSION` accurate.
- Repo context for the skill: [`PRODUCT.md`](PRODUCT.md) + [`DESIGN.md`](DESIGN.md).
- The design detector can run in CI; see upstream
  [`docs/…/detector`](https://impeccable.style/docs/detector). `npm run detect` runs it locally
  if Node is available.
- House rules for agents are in [`AGENTS.md`](AGENTS.md).

---

## Local checks

```sh
npm run check        # node scripts/check-links.mjs — every local href/src resolves
npm run serve        # node scripts/serve.mjs
npm run detect       # npx impeccable detect site   (requires Node)
```

## Requirements

- **Site:** any browser. No build.
- **Dev/checks:** [Node.js](https://nodejs.org) ≥ 18 for `scripts/`. Python 3 for local preview is
  a fine alternative. Git.

## License

Code and repo scaffolding: **MIT** ([`LICENSE`](LICENSE)). Page content (the Q&A, guides and
brand assets © Αντώνης Μπαστάκης) is provided for informational use; see [`LICENSE`](LICENSE).
The vendored **Impeccable** skill is **Apache-2.0** with its own `LICENSE`/`NOTICE.md`.
Bundled PDFs are public Greek administrative documents (ΚΥΑ / ΦΕΚ); see
[`site/assets/docs/`](site/assets/docs/).

This guide is **informational, not legal advice**. For official interpretation contact the
competent Directorate of Development (Δ/νση Ανάπτυξης) or an accredited inspection body.

---

### For AI agents

See [`AGENTS.md`](AGENTS.md). Short version: keep it zero-build, preserve Greek/English parity,
don't invent legal claims, don't break links, run `npm run check`, and let the Impeccable skill
handle UI work.
