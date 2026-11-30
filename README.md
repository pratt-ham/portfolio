# Portfolio

Personal portfolio site for Pratham Bhalla. Static site, no build step, no dependencies.

Live: https://pratham-bhalla.vercel.app (the older https://portfolio-xi-wine-96.vercel.app still serves the same site; no redirect, both kept on purpose).

## Agent handoff

Last updated: 2026-11-30. Read this before changing anything.

### Files

- `index.html`: all content. Sections in order: music player (fixed top bar), intro, Selected Work (ledger list), Read (horizontal book shelf), Languages (ledger list), commonplace-book quote carousel, footer.
- `styles.css`: all styling. Dark by default, light via toggle. CSS variables `--bg`, `--ink`, `--muted`, `--faint`, `--rule`. System font stack plus Mukta for Devanagari. Single 42rem column, minimal and quiet.
- `theme.js`: dark/light toggle, saved in localStorage as `pb-theme`.
- `player.js`: YouTube-backed music player in the top bar.
- `shelf.js`: drag/scroll behaviour for the book shelf.
- `carousel.js`: cross-fading quote carousel with dots.
- `favicon.svg`.

### Conventions

- Reuse the `.ledger` list markup for any new list section: `<li><span class="entry"><strong>Name</strong><span class="note">Description</span></span><span class="year">Right-hand label</span></li>`. No new CSS needed. The `.year` span is optional.
- Section headings are `<h2 id="x-h">` with `aria-labelledby` on the section.
- Asset links carry a cache-busting `?v=` query (for example `styles.css?v=20261130f`). Bump it when you change that file.
- Keep the tone plain. No marketing words, no emdashes.

### Deploy

Push to `main`. Vercel (project `portfolio`, team `pdc10`) deploys it as a static site within about 30 seconds. Both domains above are attached to that one project as Production domains. Changes show on both.

### Content decisions (from the owner)

- Bio line: "tech entrepreneur (generalist) and writer based in Mumbai". The meta description matches it. There are no og/twitter description tags.
- Languages, as given by the owner: Hindi / Urdu (one language, native speaker), English C2 (non-native phonology), Punjabi B2 (working proficiency), Turkish B1 (working proficiency), Sanskrit (liturgical interpretation, no CEFR level), Persian A1 (currently studying). CEFR level sits on the right, description in italics.
- Nothing in the repo hardcodes the old Vercel URL. Links to other vercel.app projects (Maktub, Stamped) are intentional.

### Open items

- Old URL redirect to the new one: owner chose to leave both live. Do not add a redirect without asking.
- Nothing else pending.

### Verification checklist

After any change, load https://pratham-bhalla.vercel.app on desktop and a 390px mobile viewport, check the changed section, and confirm no horizontal overflow.
