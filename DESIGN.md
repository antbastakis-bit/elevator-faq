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
--navy:#0d2138;  --navy2:#15324f;  --blue:#1766a8;  --teal:#0d797b;
--amber:#e8a13a; --ink:#16232f;    --muted:#5d6d7d;  --line:#dce4ea;
--bg:#f4f7f9;    --card:#fff;       --soft:#eaf2f7;
```

- Background `--bg`; cards `--card` (#fff); body `--ink`; muted `--muted`; hairlines `--line`.
- Accent `--blue`; header navy `--navy`→`--navy2`; secondary `--teal`; highlight `--amber`.
- **Per-category accent** via `.cat[data-cat="…"]` / `.chip[data-filter="…"]` setting
  `--sec` / `--sec-soft`. 10 categories. Don't add ad-hoc colors; reuse tokens.
- Small text on tinted category surfaces needs ≥4.5:1, so the darker `--sec` /
  `--teal` / amber-link values (`#0d797b`, `#287b4e`, `#926036`, `#986011`, `#af4379`,
  `#5a5ec5`, `#9e6915`) are deliberately a shade deeper than the decorative accents they
  replace; hues are unchanged. Check contrast before lightening them again.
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
- `8px` base rhythm; spacing tokens `--sp-1:8px`, `--sp-2:16px`, `--sp-3:24px`,
  `--tap:44px`, `--stick-offset:12px` (small breathing room for deep links).
  `@page{size:A4;margin:12mm 10mm}` print.
- `@media(max-width:900/760/640px)` responsive. `viewport-fit=cover`; `env(safe-area-inset-*)`
  on `.wrap`, header, language switch and toolbar. Toolbar is **`position:relative`**
  (`z-index:20` so its negative margin stays above the positioned header): it scrolls away
  with the page instead of staying pinned (`--sp-3` inset desktop, `12px` phone); search
  and action buttons wrap as one centered group on desktop. Chips use
  `justify-content:safe center` and **wrap onto centered rows on desktop/tablet**, so no
  scrollbar is needed and every filter is visible at once. Only phones (`≤640px`) keep a
  single swipeable chip row. `.chips` hides its scrollbar in every browser
  (`scrollbar-width:none` + `::-webkit-scrollbar`); swiping/keyboard scrolling still works.
  On phones (`≤640px`) the toolbar becomes a two-row 44px grid: full-width search above
  three icon-only action buttons plus the scrollable chip strip. The button labels stay
  in the DOM as visually-hidden accessible names. Short landscape (`≤900px` wide,
  `≤520px` tall) drops the toolbar's negative margin so it cannot eat the viewport.
- `.qa-list`, `.qgrid`, `.pdf-grid`, `.form-grid`, `.tblwrap` for tables (horizontal scroll,
  `tabindex="0"` for keyboard scrolling).

## Components (existing; reuse)

- **`header`** gradient navy; `.badge`, `.sub`, `.meta`, `.header-contact`, `.header-brand`,
  `.brand-line`, logo + `apple-touch-icon`, `.lang-switch` (`.lang-btn`, `aria-pressed`,
  inline SVG flags, `focus-visible`), `.skip-link`.
- **`.toolbar`** relative/in-flow: `.search` (icon, `input#q`, `.search-clear`), `.btn` (`.primary`),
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

- Collapsible `<details>`; `revealTarget`, `scrollToTarget` (12px gap), `openHashTarget`,
  deep links `#qa-…`/`#cat`, `history.pushState`, `href="#…"`.
- **Search** accent-insensitive Greek, current-language only, combined with category filter,
  `empty` live region, `/` focus, `Esc`, `clearSearch`.
- **Language** `setLang`, persisted `faq-lang`, `aria-pressed`, `applyLangAttributes`.
- **Print** `beforeprint`/`afterprint`, `syncPrintLang`, auto-expand, print button.
- **Contact** `mailto:` + user-clicked Gmail compose link + Clipboard API + `esc()`,
  `form.reportValidity`, no server. Submit copies the full message automatically (Clipboard API
  with `execCommand` fallback), shows escaped mailto/Gmail links, scrolls the status into view,
  and opens the mail client via a temporary anchor. The Gmail URL is only followed on click, so
  nothing external loads automatically. If no mail handler exists, the Gmail link works in the
  browser; if copying is blocked, the status shows a selectable textarea.
- **Back-to-top**, `prefers-reduced-motion`, focus management.
- **localStorage** `faq-lang` in `try/catch`; no cookies. The footer total comes from the
  first-party Cloudflare Worker in `counter/` (day-scoped salted hash, no IP stored); the row
  stays hidden until a value arrives and if the request fails.

## Accessibility

Semantic `header/main/section/footer`, `aria-labelledby`, `role="group"`, `aria-label`,
`aria-pressed`, `aria-live="polite"`, `role="status"`, `aria-hidden`, `alt`, `lang`,
`width/height`, `focus-visible`, `hidden`, skip link, `<noscript>`-safe reading Greek.
`prefers-reduced-motion`. Contrast ≥ AA. `target="_blank"` + `rel="noopener"`.
Header contact items are inline-flex rows with `align-items:center` and a 44px minimum
height, so emoji, plain text and links share one baseline (no one item sitting higher).
Phone: interactive targets ≥44px (language buttons, chips, clear, links, action icons),
16px form inputs/textarea to prevent iOS focus zoom, `-webkit-tap-highlight-color` and
`:active` feedback on coarse pointers, safe-area-aware fixed back-to-top and skip link.
Deep-link `scroll-margin-top` uses the fixed `--stick-offset:12px` (no sticky bar).

## Assets

- `site/assets/img/`: `logo.png` (485×220), `logo-660.webp` (2× logo served via
  `<picture>`, preloaded), `og-cover.jpg` (1200×630 social card), `business-card.jpg`,
  `contact-logo.jpg`, `apple-touch-icon.png` (180), `kya-28425-2008-preview.webp`,
  `fek-2604-b-preview.webp`.
- `site/assets/docs/`: `kya-28425-2008.pdf`, `fek-2604-b.pdf`.
- `favicon.svg`, `site.webmanifest`, `robots.txt`, `sitemap.xml`, `404.html`, `_headers`,
  `.nojekyll`.
- Logo on navy; no new icons unless needed; `aria-hidden` decorative SVG.

## Print

A4; hide toolbar/notice/links/lang/to-top; `print-color-adjust:exact`; `break-inside:avoid`;
expand `.qa`; active-language only; contact printable.

## Anti-slop / what to avoid

No purple→blue gradients on cards, no nested cards, no icon-tile above every heading, no
oversized rounded pills everywhere, no decorative shadows, no emoji slop in UI (existing 📄/⚠️/
📞/✉️ content emoji ok but don't add more), no centered-everything, no generic "AI beige",
no new web fonts, no third-party images, no tracking. Preserve restraint.
