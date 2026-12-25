# MayankRajJaiswal.com — Digital Identity HQ

The official personal site of **Mayank Raj Jaiswal**, Enterprise Security Architect, AI Researcher, Speaker, and Author. It is a statically generated, accessibility-audited site (WCAG 2.2 AA target) deployed to GitHub Pages, with a Playwright suite that gates every deploy.

> **© Mayank Raj Jaiswal. All rights reserved.** This repository is public for
> transparency and review, but it is not open-source: no license is granted to
> reuse the code, written content, portrait, or branding. The source was
> previously described as "open-source" without a LICENSE file, which was
> inaccurate — absent an explicit license, default copyright applies.

---

## Contents

1. [Stack at a glance](#stack-at-a-glance)
2. [Repository layout](#repository-layout)
3. [Content model](#content-model)
4. [Features](#features)
5. [Security posture](#security-posture)
6. [Known gaps](#known-gaps)
7. [Local development](#local-development)
8. [Testing](#testing)
9. [CI/CD and deployment](#cicd-and-deployment)
10. [Documentation map](#documentation-map)

---

## Stack at a glance

| Layer | Choice | Installed version |
| --- | --- | --- |
| Framework | Astro (static output) | 5.18.2 |
| Styling | Tailwind CSS, `darkMode: 'class'`, `@tailwindcss/typography` | 3.4.0 |
| Content | MDX (`@astrojs/mdx`), Astro Content Collections with a Zod schema | 4.0.0 |
| Feeds / SEO | `@astrojs/rss`, `@astrojs/sitemap` | 4.0.19 / 3.7.3 |
| Icons | `@lucide/astro` | 0.556.x |
| Fonts | Geist and JetBrains Mono, self-hosted variable WOFF2 (latin) | via `@fontsource-variable/*` |
| Image tooling | `sharp` (dev-only, used by `scripts/generate-images.mjs`) | 0.35.x |
| Testing | Playwright + `@axe-core/playwright` across Chromium, Firefox, WebKit | 1.61.1 |
| Runtime | Node 24 (CI pins 24; local v24.15.0) | — |
| Host | GitHub Pages, custom domain `www.mjaiswal.com` (DNS at GoDaddy; the old `mayankrajjaiswal.com` redirects to it at the registrar) | — |

The site has **no client-side framework**. Astro ships no framework runtime, and the test suite asserts zero external script bundles on load. Interactivity (theme toggle, drawer, scroll-spy, security simulator, contact form feedback) is small inline `<script is:inline>` blocks.

---

## Repository layout

```text
.github/workflows/deploy.yml   Test (gate) → Build → Deploy pipeline
public/                        Static assets copied verbatim to dist/
  .well-known/security.txt     RFC 9116 disclosure policy
  fonts/                       Geist + JetBrains Mono variable WOFF2
  images/                      Portrait derivatives (AVIF/WebP/JPEG at 1x/2x)
  resume/                      Resume signature and press-kit placeholders (see Known gaps)
  manifest.json, sw.js         PWA installability and network-first service worker
  llms.txt, robots.txt         LLM-crawler guidance and crawler allowances
  _headers                     Netlify/Cloudflare-style headers — inert on GitHub Pages
scripts/generate-images.mjs    Regenerates portrait derivatives and PWA raster icons
src/
  components/layout/           Header (desktop nav, scroll-spy, mobile drawer), Footer
  components/sections/         One component per homepage section
  content/blog/                13 MDX posts (validated at build time)
  content/config.ts            Zod schema for the blog collection
  data/                        Typed content: experience, projects, case studies,
                               certifications, research, speaking, media, recognition,
                               mobile security, timeline, testimonials
  layouts/Layout.astro         <head>: meta, CSP, theme script, frame-buster, JSON-LD
  layouts/BlogPostLayout.astro Article template
  pages/                       index, blog (index, [slug], tag/[tag]), projects/[slug],
                               now, uses, rss.xml, 404
  styles/global.css            @font-face, base styles, print stylesheet
tests/                         12 Playwright spec files + shared helpers
astro.config.mjs               Site URL, trailingSlash: 'always', sitemap lastmod, MDX
playwright.config.ts           Three engines; builds and previews before testing
tailwind.config.mjs            Colour scale (50–950), fonts, darkMode
vercel.json, public/_headers   Header configs kept in sync with the CSP (inert on Pages)
DESIGN_SYSTEM.md               Information architecture, typography, contrast rules
HANDOVER.md                    Operator guide: adding posts, editing data, launching
```

---

## Content model

Almost all copy lives in typed data files, so most edits do not touch components.

| To change | Edit |
| --- | --- |
| Roles and timeline | `src/data/experience.ts`, `src/data/timeline.ts` |
| Projects and case studies | `src/data/projects.ts`, `src/data/case-studies.ts` |
| Certifications | `src/data/certifications.ts` |
| Research and publications | `src/data/research.ts` |
| Speaking engagements | `src/data/speaking.ts` |
| Gallery photos (alt text, captions, homepage featured set) | `src/data/gallery.ts`; image files in `src/assets/gallery/` |
| Media appearances, recognition | `src/data/media.ts`, `src/data/recognition.ts` |
| Mobile security areas and defence layers | `src/data/mobile-security.ts` |
| Testimonials | `src/data/testimonials.ts` (seeded empty; section auto-hides) |
| Blog posts | New `.mdx` file in `src/content/blog/`; frontmatter must pass the Zod schema |

Blog posts are rendered at `/blog/<slug>/` with canonical links, JSON-LD (`TechArticle`, with `about` entities derived from tags), an Open Graph article block, and an RSS entry at `/rss.xml`.

---

## Features

**Homepage sections** (in order): Hero, About, Experience, Projects, Research, Post-Quantum Cryptography & Crypto-Agility, Mobile Security, Security Simulator, Recent Writing, Speaking, Gallery (eight-photo collage), Media, Recognition, Testimonials (auto-hidden while empty), Certifications, Timeline, Contact.

**Other routes:** `/blog/` index, `/blog/<slug>/`, `/blog/tag/<tag>/`, `/projects/<slug>/` case studies, `/now/`, `/uses/`, `/gallery/` (full photo set with a keyboard- and swipe-navigable viewer), `/rss.xml`, and a `/404/` page.

1. **Blogging hub (MDX).** Content Collections compile `.mdx` into individual pages with tag archives and a responsive reading layout. Feeds are generated with `@astrojs/rss`.
2. **Anti-flicker theme engine.** A blocking script in `<head>` resolves the theme from `localStorage` or the OS preference before first paint, so there is no flash. A manual toggle lives in the header.
3. **Scroll-spy navigation.** An `IntersectionObserver` highlights the desktop menu item for the section in view. The mobile drawer is `inert` while closed and returns focus to its toggle on close.
4. **Mobile security.** Platform work on Samsung Knox, firmware-upgrade integrity, and the Thales Ezio/OATH mobile SDK, with a layered RASP view. Source: `src/data/mobile-security.ts` and `src/components/sections/MobileSecurity.astro`.
5. **Interactive security simulator.** `src/components/sections/SecuritySimulator.astro` has two client-side walkthroughs: a WebAuthn/FIDO2 passkey registration-and-assertion flow and an OAuth 2.0 authorization-code grant. It has an animated entity diagram and a live terminal log. It is entirely simulated, with no network calls and no real key material.
6. **Progressive Web App and offline shell.** `public/manifest.json` provides installability with PNG icons (SVG-only manifests block the Android install prompt). `public/sw.js` is a **network-first** service worker with a small precache. Network-first was deliberate: cache-first served unstyled layouts after a deploy (commit `9a07a68`).
7. **Machine-readable disclosure.** `public/.well-known/security.txt` (RFC 9116), `public/mayank_pgp.asc`, and `public/llms.txt`. `robots.txt` explicitly allows `ChatGPT-User`, `ClaudeBot`, and `PerplexityBot`.
8. **Structured data.** The homepage emits `ProfilePage` with a `Person` as `mainEntity`. The book and scholarly article are also described in JSON-LD. Every `sameAs` link must be verifiable (see [Security posture](#security-posture)).
9. **Portrait delivery.** Served through `<picture>` as AVIF → WebP → JPEG at 1x/2x, pre-cropped to the rendered 4:5 box. The 1x AVIF is about 10 KB, down from about 39 KB for the original. The LCP image is preloaded in the same format `<picture>` will pick. Explicit `width`/`height` reserve layout space, and an SVG avatar behind the image is revealed by an `onerror` handler.
10. **Accessibility.** Skip link, visible focus indicators, `sr-only` entity name inside the hero `<h1>`, a single `<h1>` per page, and a 24px minimum target size checked at four viewports.

---

## Security posture

### What is enforced on GitHub Pages

GitHub Pages **cannot serve custom HTTP response headers.** The policies in `vercel.json` and `public/_headers` are therefore **inert on the live site.** They are kept as ready configuration for a future host migration, and a test asserts that the CSP directive set is identical across all three locations.

| Policy | Mechanism | Status on GitHub Pages |
| --- | --- | --- |
| `Content-Security-Policy` | `<meta http-equiv>` in `Layout.astro` | ✅ Enforced |
| `Referrer-Policy` | `<meta name="referrer">` (`strict-origin-when-cross-origin`) | ✅ Enforced |
| Clickjacking defence | Inline frame-buster script | ✅ Enforced (JavaScript-dependent) |
| `upgrade-insecure-requests` | CSP directive | ✅ Enforced in production builds only |
| `Strict-Transport-Security` | — | ❌ Not possible; use **Enforce HTTPS** |
| `X-Content-Type-Options` | — | ❌ No `<meta>` equivalent |
| `X-Frame-Options` / `frame-ancestors` | — | ❌ Ignored in `<meta>`; hence the frame-buster |

### The live CSP

Built from a directive array in `src/layouts/Layout.astro`:

- `default-src 'self'`; `base-uri 'self'`; `object-src 'none'`; `frame-src 'none'`; `worker-src 'self'`; `manifest-src 'self'`
- `script-src 'self' 'unsafe-inline'` and `style-src 'self' 'unsafe-inline'` (inline scripts and styles are used by design)
- `font-src 'self'`; `img-src 'self' data:`
- `connect-src 'self' https://api.web3forms.com` and `form-action 'self' https://api.web3forms.com` (contact form only; see below)
- `upgrade-insecure-requests`, **production builds only**

### The one third-party origin

The page itself makes **no third-party requests on load**, and `performance-assets.spec.ts` asserts this. The contact form is the exception: on submit it POSTs to `https://api.web3forms.com/submit` with a public Web3Forms access key. It also carries a honeypot field (`botcheck`). `security.spec.ts` checks that the form posts only to an allowed origin and keeps its spam protection in place.

### Why `upgrade-insecure-requests` is production-only

It rewrites every `http://` subresource to `https://`. Locally, `astro dev` and `astro preview` serve plain HTTP on localhost. WebKit honours the upgrade, cannot reach `https://localhost:4321`, and renders with **no CSS, no fonts, and no service worker**. Chromium and Firefox exempt localhost, so the failure appears only in WebKit. `playwright.config.ts` sets `PUBLIC_PLAYWRIGHT=1` for its server, which omits the directive. `security.spec.ts` builds without that flag to prove production still receives it.

### Other integrity rules

- **`sameAs` targets must resolve to a real profile.** `orcid.org` returns HTTP 200 even for non-existent iDs, so a link check cannot catch a bad ORCID. The ORCID that was live here failed its ISO 7064 MOD 11-2 checksum and was removed. `seo-schema.spec.ts` validates the checksum for any ORCID that is present.
- **No invented content.** Testimonials must be verbatim and attributable. The section stays hidden until real quotes exist.
- **Placeholders are forbidden in shipped HTML.** Search-console verification tags were removed because they shipped as literal `YOUR_..._KEY_HERE` strings. `content.spec.ts` checks for placeholder text.

---

## Known gaps

Tracked deliberately so they are not mistaken for finished work:

- **`/resume/resume.pdf` returns 404.** `Certifications.astro` links both the PDF and its detached signature `resume.pdf.sig`, which is present. The signature has nothing to verify until the PDF is added. This is asserted in `tests/content.spec.ts` and allow-listed in the broken-link test.
- **`/resume/mayank_press_kit.zip` returns 404.** Linked from `Speaking.astro`.
- **No analytics provider is enabled.** There is no traffic, referrer, or article-performance visibility. `Layout.astro` has a commented block for Cloudflare Web Analytics, Plausible, and GoatCounter, each with its CSP directive. Uncomment one and add a token.
- **No search-console verification.** Add a real tag from Google Search Console or Bing Webmaster Tools, or use DNS TXT verification.
- **Testimonials are empty.** `src/data/testimonials.ts` is seeded `[]`. Add real, attributable quotes (ideally with a LinkedIn permalink) to enable the section.
- **Contact form depends on a third party.** If Web3Forms is unavailable, form submissions fail. A direct `mailto:` card on the Contact section remains as the alternative route.

---

## Local development

Requires Node 24 (Astro 5.18 supports 18.20.8, 20.3+, and 22+; CI uses 24).

```bash
npm install
npx playwright install      # first run only: download browser binaries
npm run dev                 # dev server on http://localhost:4321
npm run build               # static build to dist/
npm run preview             # serve dist/ (plain HTTP — see the WebKit note above)
node scripts/generate-images.mjs   # only after replacing public/images/mayank-portrait.jpg
```

Do not leave a preview server running from a plain `npm run build`. Playwright will reuse it, and that `dist/` still contains `upgrade-insecure-requests`, which makes every WebKit test fail with a misleading "no CSS" symptom. `npm run test` on its own always builds correctly.

---

## Testing

The Playwright suite guards accessibility, SEO, security, performance, content integrity, and PWA behaviour. It runs on **Chromium, Firefox, and WebKit**.

**Size:** 12 spec files, **169 tests per engine, 507 in total**, with roughly 300 `expect()` calls. Counts come from `npx playwright test --list`.

| Spec | Covers |
| --- | --- |
| `accessibility.spec.ts` | WCAG 2.2 AA axe sweep on every route in both themes; banned colour pairings; heading hierarchy; accessible names; skip link; keyboard operability |
| `seo-schema.spec.ts` | Meta uniqueness, canonicals, JSON-LD graphs, ORCID checksum, sitemap, RSS ordering, redirect-free internal links, same-page anchor targets, external-link attribution |
| `security.spec.ts` | CSP meta on every page; zero CSP violations and console errors; interactive JS runs under CSP; production-only `upgrade-insecure-requests`; frame-buster; `security.txt` fields and future `Expires`; PGP key reachable; form posts to an allowed origin with spam protection |
| `performance-assets.spec.ts` | No third-party fonts, images, or origins on load; zero external script bundles; self-hosted font weights; AVIF/WebP negotiation; image dimensions; render-blocking and payload budgets |
| `pwa-touch-targets.spec.ts` | Touch target sizing (WCAG 2.5.8, 24px); responsive integrity and overflow at eight widths (320→2560px); manifest and raster icons; service worker registration |
| `mobile-drawer-a11y.spec.ts` | Drawer is `inert` and unreachable when closed; focus returns to toggle on Enter and Escape |
| `content.spec.ts` | No placeholder text; post depth; frontmatter validity; duplicate-H1 guard; testimonials section behaviour; licence claims |
| `code-quality.spec.ts` | Static source checks: no assignment-in-condition in inline scripts; no non-standard SVG; no dead `astro:after-swap` listeners; print stylesheet names no removed font; CSP identical across the three files; precache list has no un-slashed routes or unused assets |
| `mobile-security.spec.ts` | Mobile Security section content, mobile case studies, mobile blog posts, and mobile security schema |
| `pqc.spec.ts` | PQC section placement and card links, PQC topics in Person `knowsAbout`, removed credential, hero chip, no visible "expert" |
| `new-features.spec.ts` | Project case studies; book and scholarly-article structured data; Media and Recognition sections; Now and Uses pages; blog tag archives; content accuracy fixes |

```bash
npm run test                          # full suite, all three engines
npm run test -- --project=chromium    # one engine while iterating
npx playwright test tests/seo-schema.spec.ts   # one spec
npx playwright show-report            # open the HTML report from the last run
```

`npm run test` builds the production payload and serves it on port 4321 before running. The web server is started by Playwright, so you do not start one yourself. Retries are 1 locally and 2 in CI.

### Writing new tests

- **Never wait on `networkidle` or `load` for navigation.** The service worker keeps a connection open, so the page never goes idle. Use the `goto()` helper in `tests/helpers.ts` (`waitUntil: 'commit'` plus an explicit wait).
- **Disable CSS transitions before asserting colour.** Toggling the theme mid-test makes axe sample blended values and report contrast failures that exist in neither theme. `applyTheme()` handles this.
- **Use shared helpers.** `goto()`, `applyTheme()`, `ALL_PAGES`, and `THEMES` live in `tests/helpers.ts`.

---

## CI/CD and deployment

`.github/workflows/deploy.yml` runs on pushes and pull requests to `main`, and on manual dispatch.

1. **`test` — quality gate** (20-minute timeout). Installs dependencies with `npm ci`, runs `npm audit --audit-level=high` as a non-blocking step, works around a stale Google Chrome apt source (runner-images issue #14708), installs Chromium with `--with-deps`, and runs `npx playwright test --project=chromium`. A failing a11y, SEO, or CSP check stops the pipeline. On failure it uploads the Playwright report for seven days.
2. **`build`** (needs `test`). Uses `withastro/action@v6` with Node 24 and npm, which uploads the Pages artifact with hidden files included so `/.well-known/security.txt` is deployed.
3. **`deploy`** (needs `build`, skipped on pull requests). Publishes to the `github-pages` environment with `actions/deploy-pages@v5`.

CI runs **Chromium only** for speed. Run all three engines locally before pushing, because WebKit has caught issues the other two missed.

### Launch checklist (custom domain)

1. Point DNS `A` records for the apex at GitHub's addresses: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
2. Add a `CNAME` for `www` pointing to `mayankrajjaiswal.github.io`.
3. In the repository's **Settings → Pages**, save `www.mjaiswal.com` as the custom domain and enable **Enforce HTTPS**.

`astro.config.mjs` sets `site: 'https://www.mjaiswal.com'` and `trailingSlash: 'always'`. GitHub Pages 301-redirects `/blog/foo` to `/blog/foo/`, so every internal link and every canonical needs the trailing slash.

---

## Documentation map

| File | Audience | Purpose |
| --- | --- | --- |
| `README.md` (this file) | Anyone reviewing the repo | What the site is, what is built, what is deliberately unfinished |
| `CLAUDE.md` | Developers and AI coding assistants | Commands, non-obvious constraints, test gotchas, conventions |
| `DESIGN_SYSTEM.md` | Anyone changing UI | Information architecture, typography, colour, contrast rules (§10) and interaction requirements (§11) |
| `HANDOVER.md` | The site owner | Step-by-step guides for posts, data edits, portrait replacement, and launch |

Read `DESIGN_SYSTEM.md` §10–11 before changing any UI.
