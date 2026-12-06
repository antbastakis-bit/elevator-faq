# AGENTS.md

Guidance for AI coding agents and human contributors working in this repo.

## What this is

A bilingual (Greek `el` / English `en`) **zero-build static website** of elevator Q&A for
Greece, grounded in **KYA οικ. Φ.Α/9.2/Οικ.28425/1245/22-12-2008 (ΦΕΚ 2604/Β), as amended**.
Published site = **`site/`**. No framework, no dependencies, no CMS, no server. **Not legal
advice.**

See [`PRODUCT.md`](PRODUCT.md) and [`DESIGN.md`](DESIGN.md) (Impeccable context), and
[`README.md`](README.md). A design skill is vendored at `.opencode/skills/impeccable`.

## Hard rules

- **Stay zero-build.** Don't add a bundler/framework or require `npm install` to view `site/`.
  Keep `site/` deployable as pure static files. No external CDNs, no third-party scripts/images,
  no tracking, no cookies.
- **Never lose Greek/English parity.** Every `<span class="i18n el">…</span>` needs a matching
  `<span class="i18n en" hidden>…</span>`. Keep `hidden` on the non-default language.
- **Don't invent legal/factual claims.** Verify against KYA 28425/2008 (as amended) and cited
  articles; keep `<span class="src">…</span>` citations; mark uncertainty; don't claim it's legal
  advice. When changing facts, update `Last updated` + `<time datetime>` and re-bundle PDFs.
- **Don't break anchors.** `id`s on `<details class="qa">`, `<section class="cat">`, `#main`,
  `#related-docs`, etc. are deep-link targets. Renaming requires updating links.
- **Don't break links/assets.** Run `node scripts/check-links.mjs`. Keep `assets/…` relative.
- **Preserve structure** of the Q&A: `<details class="qa"><summary><span class="qnum">N</span>
  <span class="qtext i18n …">…</span>…<span class="plus">+</span></summary><div class="ans i18n …">…`.
- **Accessibility:** labelled inputs, `aria-pressed`, `aria-live`, `role`, `lang`, `alt`,
  `width`/`height`, focus-visible, `prefers-reduced-motion`, `<noscript>`-safe. `[hidden]` must
  stay `display:none !important`.
- **Privacy:** contact form stays `mailto:` + Clipboard API; no submissions to any server. The
  footer total is the only external request and must stay our own first-party Cloudflare Worker
  (`counter/`): no cookies, no IP storage, no third-party scripts/analytics. Wrap `localStorage`
  in `try/catch`.
- **Don't remove the vendored Impeccable skill** (`.opencode/skills/impeccable/`) unless asked;
  keep its `LICENSE`/`NOTICE.md`/`VERSION`.
- **Keep Greek content correct** (Greek letters, accents, final sigma `ς`, «» quotes, `άρθρο`,
  `παρ.`). Files are UTF-8; don't re-encode.

## Use Impeccable for UI work

This repo ships **Impeccable** (https://impeccable.style). For any visual/design change, load it:
`/impeccable polish site`, `/impeccable audit site`, `/impeccable typeset`, etc. Follow its
**Read** mode (this is a docs/read surface). Respect `PRODUCT.md` + `DESIGN.md`; don't "AI-slop"
the existing restrained palette. Keep `styles.css` extracted (don't inline it back).

## Conventions

- **Files:** UTF-8, LF, final newline. `site/` is the publish dir.
- **CSS:** extracted `site/assets/css/styles.css`. Use `var(--…)` tokens. BEM-ish class names
  already in use; don't invent new ad-hoc colors.
- **JS:** `site/assets/js/app.js`, dependency-free, `defer`, IIFE; read/write `localStorage` in
  `try/catch`. No `innerHTML` with untrusted data (use `esc()`).
- **i18n mechanism:** `setLang('el'|'en')`, `.i18n.el` / `.i18n.en`, `document.documentElement.lang`,
  `localStorage['faq-lang']`, `norm()` accent-insensitive Greek matching.
- **Search/filter** is client-side `apply()`; keep `.qa`/`.cat` hooks (`data-cat`, `hidden`).
- **Deploy:** GitHub Pages workflow publishes `site/`. No build. `npm run check` must pass.
  Don't add secrets.

## Checks

```sh
node scripts/check-links.mjs      # or: npm run check
node scripts/serve.mjs            # preview http://localhost:4321
```

## Content editing

Edit `site/index.html` (Greek + English spans). Update `<time datetime="YYYY-MM-DD">`, the
"Last updated" string, `PRODUCT.md`/`DESIGN.md` if design changes, and bundled PDFs in
`site/assets/docs/`. Keep `<title>`, meta `description`, and JSON-LD in sync with visible copy.

## When unsure

Ask. Small PRs. Preserve zero-build + privacy + bilingual parity + legal accuracy + the existing
restrained design. **Not legal advice.**
