# Design

Impeccable context for this restrained, readable, bilingual static guide. **Mode: Read.**
Keep in sync with `site/assets/css/styles.css`. Do not "improve" into slop.

## Overview

- One page. Content-first. Quiet professional "civic document" feel. High readability.
- No frameworks. One stylesheet. No external fonts (system stack). No images beyond logo/brand/
  PDF previews. No shadows-heavy "card soup". No gradients beyond the existing header/subtle ones.
- Restraint is the design. Match incumbent; don't redesign.

## Colors

CSS custom properties on `:root` (`site/assets/css/styles.css`):

```css
--navy:#0d2138;  --navy2:#15324f;  --blue:#1766a8;  --teal:#0f8b8d;
--amber:#e8a13a; --ink:#16232f;    --muted:#5d6d7d;  --line:#dce4ea;
--bg:#f4f7f9;    --card:#fff;       --soft:#eaf2f7;
```

- Background `--bg`; cards `--card` (#fff); body `--ink`; muted `--muted`; hairlines `--line`.
- Accent `--blue`; header navy `--navy`→`--navy2`; secondary `--teal`; highlight `--amber`.
- **Per-category accent** via `.cat[data-cat="…"]` / `.chip[data-filter="…"]` setting
  `--sec` / `--sec-soft`. 10 categories. Don't add ad-hoc colors; reuse tokens.
- Contact/status success green `#1d6334`, `#bfe3c8`, `#eaf7ee`; prohibition/error `#c0392b`.
- WCAG AA contrast on text. `color-scheme: light`. No dark mode.

## Typography

- System stack: `"Segoe UI","Helvetica Neue",Arial,sans-serif`. No web fonts. Base `line-height:1.65`.
- `font-family` inherited; `text-wrap:balance` on titles.
- Scale: `clamp(1.9rem,4.4vw,3rem)` h1; `1.03rem` sub; body 1rem; `.93/.9/.88/.86/.87/.82/.78/.72`.
- `h1`,`h2`,`h3`,`.cat h2`,`.qtext` weight 600–700. `.mark` highlights key facts.
- Letter-spacing `-.02em` titles; `.04em` badge; `.07em` brand; `.1em` eyebrow.
- `lang="el"` Greek locale matching; `norm()` NFD + strip combining marks, `el-GR`.
- Bilingual spans `.i18n.el` / `.i18n.en`; `[hidden]{display:none!important}`; `hidden` toggling.

## Spacing & layout

- `--wrap` content max `1320px`, `.wrap` padding `0 20px`; main `.wrap`.
- `8px` base rhythm; spacing tokens `--sp-1:8px`, `--sp-2:16px`, `--sp-3:24px`.
  `@page{size:A4;margin:12mm 10mm}` print.
- `@media(max-width:900/760/640px)` responsive. Toolbar `position:sticky`, inset by
  `--sp-3` (`--sp-2` on mobile) so search/actions/chips never touch its edges. Search and
  action buttons wrap as one centered group; chips use `justify-content:safe center`,
  keep horizontal scroll on narrow screens, and scroll focused chips inside the same inset.
  Controls share a 44px minimum height.
- `.qa-list`, `.qgrid`, `.pdf-grid`, `.form-grid`, `.tblwrap` for tables (horizontal scroll).

## Components (existing; reuse)

- **`header`** gradient navy; `.badge`, `.sub`, `.meta`, `.header-contact`, `.header-brand`,
  `.brand-line`, logo + `apple-touch-icon`, `.lang-switch` (`.lang-btn`, `aria-pressed`,
  inline SVG flags, `focus-visible`), `.skip-link`.
- **`.toolbar`** sticky: `.search` (icon, `input#q`, `.search-clear`), `.btn` (`.primary`),
  `.chips`/`.chip` (`.active`, `data-filter`, overflow-x), `#openAll/#closeAll/#printBtn`.
- **`.cat`** section: `.cat-head`, `.cat-icon`, `.cat-sub`, `data-cat`, per-section `--sec`.
- **`.qa`** `<details>`: `.qnum`, `.qtext`, `.plus`, `.ans`, `.src`, `.mark`, `.hint`, `.tblwrap`.
- **`.notice`**, **`.quick`** (`.qgrid`/`.qcard` `.teal/.amber/.red`, `.qlabel/.qbig/.qsub/.qmore`).
- **`.panel`**, **`.contact`**, `.who`, `.contact-actions` (`.call`/`.mail`), `.card-shot`,
  `form#contactForm`, `.form-grid`, `.field`, `.status`, `.form-note`, `.btn`, `.links`.
- **`.pdf-grid`**/`.pdf-card`, `.pdf-thumb`, `.pdf-info`, `.pdf-title/.sub/.desc/.open`.
- **`.empty`**; **`.to-top`**; `footer`, `.visits`.
- `style="margin-top:28px"` inline on `#related-docs`; minimal otherwise.

## Interaction

- Collapsible `<details>`; `revealTarget`, `scrollToTarget` (toolbar offset), `openHashTarget`,
  deep links `#qa-…`/`#cat`, `history.pushState`, `href="#…"`.
- **Search** accent-insensitive Greek, current-language only, combined with category filter,
  `empty` live region, `/` focus, `Esc`, `clearSearch`.
- **Language** `setLang`, persisted `faq-lang`, `aria-pressed`, `applyLangAttributes`.
- **Print** `beforeprint`/`afterprint`, `syncPrintLang`, auto-expand, print button.
- **Contact** `mailto:` + Clipboard API + `esc()`, `form.reportValidity`, no server.
- **Back-to-top**, `prefers-reduced-motion`, focus management.
- **localStorage** `faq-lang`, `faq-visits` in `try/catch`; no cookies; local-only counter.

## Accessibility

Semantic `header/main/section/footer`, `aria-labelledby`, `role="group"`, `aria-label`,
`aria-pressed`, `aria-live="polite"`, `role="status"`, `aria-hidden`, `alt`, `lang`,
`width/height`, `focus-visible`, `hidden`, skip link, `<noscript>`-safe reading Greek.
`prefers-reduced-motion`. Contrast ≥ AA. `target="_blank"` + `rel="noopener"`.

## Assets

- `site/assets/img/`: `logo.png` (485×220), `business-card.jpg`, `contact-logo.jpg`,
  `apple-touch-icon.png` (180), `kya-28425-2008-preview.webp`, `fek-2604-b-preview.webp`.
- `site/assets/docs/`: `kya-28425-2008.pdf`, `fek-2604-b.pdf`.
- `favicon.svg`, `site.webmanifest`, `robots.txt`, `404.html`, `_headers`, `.nojekyll`.
- Logo on navy; no new icons unless needed; `aria-hidden` decorative SVG.

## Print

A4; hide toolbar/notice/links/lang/to-top; `print-color-adjust:exact`; `break-inside:avoid`;
expand `.qa`; active-language only; contact printable.

## Anti-slop / what to avoid

No purple→blue gradients on cards, no nested cards, no icon-tile above every heading, no
oversized rounded pills everywhere, no decorative shadows, no emoji slop in UI (existing 📄/⚠️/
📞/✉️ content emoji ok but don't add more), no centered-everything, no generic "AI beige",
no new web fonts, no third-party images, no tracking. Preserve restraint.
