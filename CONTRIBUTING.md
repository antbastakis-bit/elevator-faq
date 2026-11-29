# Contributing

Thanks for considering a contribution. This is a small, **zero-build static site**; keep changes
small and reviewable.

## Ground rules

1. **No build step.** `site/` must stay plain HTML/CSS/JS deployable as-is. No frameworks,
   no CDNs, no external scripts/images, no tracking.
2. **Greek + English parity.** Every `<span class="i18n el">…</span>` needs a sibling
   `<span class="i18n en" hidden>…</span>`. Don't ship half-translated sections.
3. **Legal accuracy.** Claims must match **KYA οικ. Φ.Α/9.2/Οικ.28425/1245/22-12-2008 (ΦΕΚ 2604/Β)**,
   as amended, and the cited articles. Cite the source in `<span class="src">…</span>`. When facts
   change, update the `Last updated` date and `<time datetime>`, and re-bundle PDFs. **Not legal
   advice.**
4. **Don't break links/anchors.** Deep-link IDs (`#qa-…`, `#category`) are public. Run
   `npm run check`.
5. **Keep the design system.** Use the tokens/components in `DESIGN.md`; don't introduce new
   colors/fonts without updating it. The **Impeccable** skill is vendored — load it
   (`/impeccable`) for UI work and don't strip `.opencode/skills/impeccable`.
6. **Accessibility is not optional.** Labelled controls, focus-visible, `aria-*`, sufficient
   contrast, `prefers-reduced-motion`, alt text, `lang`.
7. **Privacy.** No new third-party requests. The contact form stays `mailto:` + clipboard; no
   server. Visit counting stays local.

## Workflow

```sh
git checkout -b my-change
# edit site/…
npm run check                 # node scripts/check-links.mjs
node scripts/serve.mjs        # preview at http://localhost:4321
```

Keep `Greek ↔ English` symmetry and re-run the checker. For UI changes, run
`/impeccable polish site` or `/impeccable audit site` in OpenCode.

## Pull requests

- One logical change per PR.
- Explain the **user-visible** effect and, for content changes, the **source** (article / ΦΕΚ / link).
- Note any change to `DESIGN.md` / `PRODUCT.md` / `AGENTS.md`.
- Mention which languages you updated and how you tested (search, filters, print, language toggle,
  keyboard, mobile, `npm run check`).

## Reporting issues

Open an issue with a clear title, steps to reproduce, expected vs. actual, browser/OS, screenshots,
and for content accuracy a link to the authoritative source. **Do not file security issues in
public;** see `SECURITY.md` if present, otherwise contact the maintainer privately.

## Code style

- No semicolon requirement is enforced; match surrounding style. UTF-8, LF line endings, final
  newline (`.editorconfig` / `.gitattributes`).
- Keep JS dependency-free and compatible with evergreen browsers; guard `localStorage` in
  `try/catch`.
- HTML: lowercase tags, double-quoted attrs, `lang`, `aria-*`, `width`/`height` on images.
