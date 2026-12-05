# Portfolio

Personal portfolio site for Pratham Bhalla. Static site, no build step, no dependencies.

Live: https://prathambhalla.com (custom domain, bought 2026-11-30 on Cloudflare registrar). www.prathambhalla.com 308-redirects to the apex. The Vercel URLs https://pratham-bhalla.vercel.app and https://portfolio-xi-wine-96.vercel.app still serve the same site; no redirect, kept on purpose. Canonical tags point every copy at prathambhalla.com so search ranking consolidates there.

## Agent handoff

Last updated: 2026-12-05. Read this before changing anything.

### Files

- `index.html`: all content. Sections in order: music player (fixed top bar), intro, Selected Work (ledger list), Read (horizontal book shelf), Languages (ledger list), commonplace-book quote carousel, footer.
- `styles.css`: all styling. Dark by default, light via toggle. CSS variables `--bg`, `--ink`, `--muted`, `--faint`, `--rule`. System font stack plus Mukta for Devanagari. Single 42rem column, minimal and quiet.
- `theme.js`: dark/light toggle, saved in localStorage as `pb-theme`.
- `player.js`: YouTube-backed music player in the top bar.
- `shelf.js`: drag/scroll behaviour for the book shelf.
- `carousel.js`: cross-fading quote carousel with dots.
- `favicon.svg`.
- `photos/index.html`: unlinked-from-nav photos page (footer link only), 10 photos. Visible order is a fixed deliberate mix, not age-sorted; ages are interleaved on purpose. Each figure carries `--ar` (aspect ratio w/h); `ph-a`/`ph-b`/`ph-c` set `--m` flex-basis multipliers that control where rows break, and `ph-wide` (the panorama) takes a full row. Keep the JSON-LD ImageObject list, alt texts and filenames terse ("Pratham Bhalla", "as a child", "as a toddler" only; the owner rejected descriptive metadata). The homepage photo `/2-pratham-bhalla.jpg` is reused in the grid at the same URL.
- `photos.js`: photos page lightbox (click to open, arrows/counter/Esc/swipe); reads the grid's DOM order. Polaroids are draggable (pointer events, touch-action none, 5px threshold, rising z-index) and pinch-resizable per card (two pointers, which also rotate with the gesture (--rr) and pan with the midpoint; or ctrl+wheel/trackpad pinch; `--s` scale 0.6 to 3, session only). On load the figures are shuffled into a random DOM order (photos.js, so the lightbox follows it; tilt may flip) and each print slides through random spots on the page and settles (Web Animations in photos.js, ~0.9s, no fades, no vertical drop) (disabled under prefers-reduced-motion). Image metadata (all invisible): per-image ImageObject JSON-LD (url, size, caption = alt, about the Person), og:image:alt, image sitemap entries. Image files carry no embedded EXIF/IPTC creator or copyright; add only with the owner's say, since some childhood photos were taken by others. Footer year: `<span data-year>` filled by theme.js with the current year (HTML holds 2026 as no-JS fallback).

### Conventions

- Reuse the `.ledger` list markup for any new list section: `<li><span class="entry"><strong>Name</strong><span class="note">Description</span></span><span class="year">Right-hand label</span></li>`. No new CSS needed. The `.year` span is optional.
- Section headings are `<h2 id="x-h">` with `aria-labelledby` on the section.
- Asset links carry a cache-busting `?v=` query (for example `styles.css?v=20261130f`). Bump it when you change that file.
- Keep the tone plain. No marketing words, no emdashes.

### Deploy

Push to `main`. Vercel (project `portfolio`, team `pdc10`) deploys it as a static site within about 30 seconds. All domains above are attached to that one project. Changes show on all of them.

### Custom domain (prathambhalla.com)

- Registrar and DNS: Cloudflare, account `Work.pratham@gmail.com`. Registered 2026-11-30, renews at about $11.17/yr.
- DNS records (all DNS only, not proxied, because Vercel terminates TLS): apex A record to 76.76.21.21, www CNAME to cname.vercel-dns.com.
- Anti-spoofing: TXT `v=spf1 -all` on the apex and a `_dmarc` reject record, since no mail is sent from this domain. Add real SPF/DKIM first if email is ever set up. A Google Search Console verification TXT record also lives on the apex; keep it.
- Vercel domains page: prathambhalla.com is Production, www.prathambhalla.com is a 308 redirect to the apex.
- TLS: Vercel auto-issues and renews the cert once DNS resolves. Do not switch the Cloudflare records to Proxied; it breaks Vercel's certificate checks.
- `vercel.json` sets security headers on every response: HSTS (2 years, includeSubDomains), X-Content-Type-Options, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy. Loosen Permissions-Policy if a future feature needs camera, mic or geo.

### SEO and indexing

- Title: "Pratham Bhalla - Tech Entrepreneur and Writer". Visually-hidden `<h1>Pratham Bhalla</h1>` sits at the top of `<main>` (uses the existing `.visually-hidden` class); the visible design is unchanged.
- Canonical, og/twitter tags and a JSON-LD Person block in `index.html` all point at https://prathambhalla.com/. Person `sameAs`: GitHub pratt-ham, RemoteOK @pratham_bhalla, Goodreads prtbhl.
- `og-image.png` (1200x630) is generated, not a photo. Regenerate it if the bio line changes.
- Favicon set: favicon.svg (original), favicon.ico, 16/32 PNGs, apple-touch-icon, android-chrome 192/512, `site.webmanifest`. All show the same serif P on dark.
- `robots.txt` allows all and references `sitemap.xml` (single URL). Update `lastmod` in the sitemap on content changes.
- IndexNow key file: `4819a9e53da64d058bdc1641224ae36d.txt` (the file name is the key). Used to ping Bing/Yandex on new URLs. To resubmit: POST JSON {"host":"prathambhalla.com","key":"<the key>","keyLocation":"https://prathambhalla.com/4819a9e53da64d058bdc1641224ae36d.txt","urlList":["https://prathambhalla.com/"]} to https://api.indexnow.org/indexnow.
- Google Analytics: GA4 property "prathambhalla.com" (property id 566240383, web stream 16445067860, measurement ID G-JB7T9D0QG4) under the "Pratham" Analytics account on work.pratham@gmail.com. The gtag.js snippet sits in index.html head. View at analytics.google.com.
- Google Search Console: domain property verified via DNS TXT, owned by work.pratham@gmail.com (getvantagepro removed 2026-11-30). Sitemap submitted.
- Bing Webmaster Tools: see note from 2026-11-30 agent report; verification may live as a CNAME to verify.bing.com. Do not remove it.

### Content decisions (from the owner)

- Bio line: "tech entrepreneur (generalist) and writer based in Mumbai". The meta description and the og/twitter description tags match it.
- Languages, as given by the owner: Hindi / Urdu (one language, native speaker), English C2 (non-native phonology), Punjabi B2 (working proficiency), Turkish B1 (working proficiency), Sanskrit (liturgical interpretation, no CEFR level), Persian A1 (currently studying). CEFR level sits on the right, description in italics.
- Nothing in the repo hardcodes the old Vercel URL. Links to other vercel.app projects (Maktub, Stamped) are intentional.

### Making edits (standing fast path)

- Zero downtime rule: never push to main directly. Every change goes branch, PR, Vercel preview check, then merge. Vercel deploys main on merge. The two Nov 30 outages both came from direct-to-main commits; keep the preview check even for one-line edits.
- Fast path: scripted git push over HTTPS with a repo-scoped fine-grained token (GitHub token "instinct-portfolio-pushes", contents read/write on this repo only, expires Feb 28, 2027; a copy lives in the owner's Instinct vault as "GitHub portfolio push token"). With it a text edit is clone, edit, push branch, PR, preview check, merge. Minutes, no browser editor.
- After changing styles.css or any asset loaded with ?v=, bump the query string in index.html so returning visitors get the new file.

### Open items

- Old URL redirect to the new one: owner chose to leave both live. Do not add a redirect without asking.
- Nothing else pending.

### Verification checklist

After any change, load https://prathambhalla.com on desktop and a 390px mobile viewport, check the changed section, and confirm no horizontal overflow.
