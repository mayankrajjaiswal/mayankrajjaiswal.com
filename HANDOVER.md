# Project Handover & Maintenance Guide: MayankRajJaiswal.com

This is the operating guide for the site: where content lives, how to publish and edit it, how to check it locally, and how it gets deployed. For the product overview see `README.md`. For developer constraints see `CLAUDE.md`. For UI rules see `DESIGN_SYSTEM.md`.

---

## 1. Project Directory Map

```text
/
├── .github/workflows/deploy.yml   # Test (gate) → Build → Deploy to GitHub Pages
├── public/                        # Static assets, copied verbatim into dist/
│   ├── .well-known/security.txt   # RFC 9116 vulnerability-disclosure policy
│   ├── fonts/                     # Geist + JetBrains Mono variable WOFF2 (latin)
│   ├── images/                    # Portrait source + generated AVIF/WebP/JPEG at 448 and 896 px
│   ├── resume/                    # resume.pdf is ABSENT; resume.pdf.sig is present (see §5)
│   ├── CNAME                      # Custom domain for GitHub Pages
│   ├── _headers                   # Header config — INERT on GitHub Pages
│   ├── icon-192.png, icon-512.png, icon-512-maskable.png, apple-touch-icon.png
│   ├── manifest.json              # PWA manifest
│   ├── sw.js                      # Service worker — network-first with a small precache
│   ├── llms.txt                   # Guidance for LLM crawlers
│   ├── robots.txt                 # Crawler policy, incl. ChatGPT-User / ClaudeBot / PerplexityBot
│   ├── mayank_pgp.asc             # PGP public key for encrypted disclosure
│   ├── humans.txt
│   └── favicon.svg
├── scripts/
│   └── generate-images.mjs        # Rebuilds portrait derivatives and PWA icons
├── src/
│   ├── content/
│   │   ├── blog/                  # MDX posts (13 today). Drop a file here to publish.
│   │   └── config.ts              # Zod schema for blog frontmatter
│   ├── data/                      # Typed site content — edit these, not components
│   │   ├── experience.ts          # Roles and achievements
│   │   ├── timeline.ts            # Career timeline milestones
│   │   ├── projects.ts            # Featured projects
│   │   ├── case-studies.ts        # Project case studies (/projects/<slug>/)
│   │   ├── research.ts            # Research areas and publications
│   │   ├── pqc.ts                 # Post-quantum areas and migration steps (homepage PQC section)
│   │   ├── mobile-security.ts     # Mobile security areas and defence layers
│   │   ├── certifications.ts      # Certifications and credentials
│   │   ├── speaking.ts            # Speaking engagements
│   │   ├── media.ts               # Media and press appearances
│   │   ├── gallery.ts             # Gallery photo entries: alt, caption, featured flag
│   │   ├── gallery-images.ts      # Build-time registry for src/assets/gallery
│   │   ├── gallery/               # (under src/assets) the gallery photo masters
│   │   ├── recognition.ts         # Advisory roles and recognition
│   │   └── testimonials.ts        # Seeded EMPTY; section hidden until filled
│   ├── components/
│   │   ├── layout/                # Header (nav, theme toggle, mobile drawer), Footer
│   │   └── sections/              # One component per homepage section (see DESIGN_SYSTEM.md §1)
│   ├── layouts/
│   │   ├── Layout.astro           # <head>: meta, CSP, theme script, frame-buster, JSON-LD, back-to-top
│   │   └── BlogPostLayout.astro   # Article shell, breadcrumbs, post metadata
│   ├── pages/
│   │   ├── index.astro            # Homepage: composes the sections in order
│   │   ├── blog/index.astro, blog/[slug].astro, blog/tag/[tag].astro
│   │   ├── projects/[slug].astro  # Case study pages
│   │   ├── now.astro, uses.astro
│   │   ├── rss.xml.ts             # RSS feed
│   │   └── 404.astro
│   └── styles/global.css          # @font-face, reduced-motion rules, print styles
├── tests/                         # 12 spec files, 169 tests per engine (see §4)
├── astro.config.mjs               # Site URL, trailingSlash, sitemap (404 excluded, blog lastmod), MDX
├── playwright.config.ts           # Three engines; builds and previews before testing
├── tailwind.config.mjs            # Manual 'class' dark mode; slate palette 50–950
├── vercel.json                    # Vercel header config — INERT on GitHub Pages
├── README.md, CLAUDE.md, DESIGN_SYSTEM.md, HANDOVER.md
```

> **Note on `_headers` and `vercel.json`:** both are kept for a possible host
> migration and have **no effect** on GitHub Pages, which cannot send custom
> response headers. The live policy is the `<meta http-equiv>` CSP in
> `Layout.astro`. The test suite asserts that the CSP directive set matches across
> all three places, so a migration stays a one-line change.

---

## 2. Editing Content

### 2.1 Where each part of the site comes from

| To change | Edit |
| --- | --- |
| Roles, companies, achievements | `src/data/experience.ts` |
| Career timeline | `src/data/timeline.ts` |
| Featured projects | `src/data/projects.ts` |
| Project case studies (detail pages) | `src/data/case-studies.ts` |
| Research areas and publications | `src/data/research.ts` |
| Post-quantum areas and migration steps (homepage PQC section) | `src/data/pqc.ts` |
| Mobile security (Knox, firmware, SDK, RASP) | `src/data/mobile-security.ts` |
| Certifications and education | `src/data/certifications.ts` |
| Speaking engagements | `src/data/speaking.ts` |
| Media and press | `src/data/media.ts` |
| Gallery photos and captions | `src/data/gallery.ts` (files in `src/assets/gallery/`) |
| Advisory and recognition | `src/data/recognition.ts` |
| Recommendations (testimonials) | `src/data/testimonials.ts` |
| Blog posts | New file in `src/content/blog/` |

Section components read from these files, so copy changes almost never need component markup changes. Content and layout are deliberately separated.

### 2.2 How to add a blog post

Astro validates every post's frontmatter against the schema in `src/content/config.ts`. A malformed block fails the build instead of publishing a broken page.

1. Create a file in `src/content/blog/`, for example `securing-jwt-signatures.mdx`. `.md` also works.
2. Add the frontmatter at the top:

   ```markdown
   ---
   title: "Your Article Title"
   description: "A short description for SEO and card summaries."
   pubDate: "YYYY-MM-DD"
   updatedDate: "YYYY-MM-DD"   # optional; add only when revising a published post
   tags: ["Security", "Architecture"]
   ---
   ```

   `title`, `description`, and `pubDate` are required. `tags` defaults to `[]`. `updatedDate` is optional.

3. Write the body in Markdown.
   - **Do not restate the title as a `#` heading.** The layout already renders it as the page's `<h1>`, so a second one creates a duplicate H1 and fails `content.spec.ts`.
   - **Internal links need a trailing slash**, for example `/blog/other-post/` and `/projects/<slug>/`. GitHub Pages redirects slashless URLs, and the redirect-free link test will fail.
   - Tags drive two things: `/blog/tag/<tag>/` archive pages, and `about` entities in the article's structured data. Tags such as `cryptography`, `pki`, `post-quantum`, `fido2`, `iam`, `samsung knox`, `mobile payments`, and `hsm` map to specific Wikipedia topics.

4. Commit and push. The post appears in `/blog/`, `/rss.xml`, `sitemap.xml` (with `<lastmod>` taken from the frontmatter date), and the homepage's Recent Writing section.

### 2.3 How to add a recommendation

The site must show only real, verbatim, attributable quotes. The section stays hidden while the array is empty, so a half-built section never ships.

1. Open `src/data/testimonials.ts`.
2. Append an entry. Copy the quote **verbatim** and do not paraphrase it:

   ```ts
   {
     id: 'jane-doe',
     quote: 'Exactly what they wrote, unedited.',
     author: 'Jane Doe',
     role: 'Engineering Manager',
     company: 'Thales Group',
     sourceUrl: 'https://linkedin.com/in/...',   // optional, strongly recommended
   }
   ```

3. The section appears under the heading **Recommendations** once the array has at least one entry. Each card with a `sourceUrl` shows a "Verify on LinkedIn" link. On a site about trust, a verifiable recommendation is worth far more than an anonymous one.

### 2.4 Adding or replacing the portrait

The hero image is served as pre-cropped AVIF, WebP, and JPEG at 1x (448 px) and 2x (896 px). The page never uses the raw source.

1. Replace `public/images/mayank-portrait.jpg`. The source is currently 3:2 landscape.
2. Regenerate the derivatives and icons:

   ```bash
   node scripts/generate-images.mjs
   ```

   This writes the six portrait files and the four PWA icons.

3. **Look at the output before you commit.** The crop anchors to the top (`position: 'north'`) so the head stays in frame in the 4:5 box.
4. If the rendered size changes, update the `width` and `height` attributes in `src/components/sections/Hero.astro` (currently 448 × 560) and the `imagesrcset` preloads in `src/layouts/Layout.astro` so they match.

### 2.4a How to add a gallery photo

The gallery has two parts: the image file and a typed entry describing it. Both are required; `tests/gallery.spec.ts` fails if they disagree.

1. Export the photo as a JPEG with a 2000 px long edge, without EXIF or GPS metadata. Sharp drops metadata unless `.withMetadata()` is called, so the resize script above is safe. Name it in lowercase with hyphens, for example `talk-cloud-security-2026.jpg`, and copy it into `src/assets/gallery/`.
2. Add an entry to `galleryItems` in `src/data/gallery.ts`:

   ```ts
   {
     file: 'talk-cloud-security-2026.jpg',
     alt: 'Speaker on stage beside a slide titled "Cloud Security", with an audience in the foreground.',
     caption: 'Cloud security talk, 2026',
     category: 'Speaking',
   },
   ```

   - `alt` describes what is visible, in 30 to 220 characters. Do not begin with "Photo of" or "Image of".
   - `caption` is a short factual line. Do not name people who are not already named on the site.
   - `featured: true` puts the photo in the homepage collage. Exactly **eight** entries must be featured; the test enforces it.
3. Run `npm run test -- --project=chromium --grep gallery`, then commit.

Files in `src/assets/gallery/` that no entry references fail the data test. Remove the file and its entry together.

### 2.5 Editing colours safely

`tailwind.config.mjs` defines the `slate` palette only for shades 50–950. A class using any other shade (`slate-750`, `blue-350`) compiles to nothing and fails silently, with no build error and no applied style. If a colour does not take effect, check the shade exists. See `DESIGN_SYSTEM.md` §10 for the contrast pairings the test suite enforces.

---

## 3. Deployment

The site is served by **GitHub Pages**, with DNS managed at **GoDaddy**.

### 3.1 Domain setup

1. Point the domain's A records at GitHub Pages:
   - `185.199.108.153`
   - `185.199.109.153`
   - `185.199.110.153`
   - `185.199.111.153`
2. Add a CNAME for `www` pointing to `mayankrajjaiswal.github.io`.
3. In the repository's **Settings → Pages**, confirm the custom domain is `www.mjaiswal.com` and **Enforce HTTPS** is checked. This is the only available substitute for an HSTS header on this host.

### 3.2 The pipeline

Pushes to `main` run `.github/workflows/deploy.yml`:

1. **Test** is a quality gate with a 20-minute timeout. It runs the Chromium suite. A failing accessibility, SEO, or CSP check stops the deploy. On failure it uploads the Playwright report as an artifact for seven days.
2. **Build** runs `withastro/action@v6` with Node 24, which includes hidden files so `/.well-known/security.txt` is deployed.
3. **Deploy** publishes to the `github-pages` environment. Pull requests run test and build only.

### 3.3 Confirming what the live site sends

```bash
curl -sSI https://www.mjaiswal.com/ | grep -i -E 'server|content-security|strict-transport'
```

Expect `Server: GitHub.com` and **no** `Strict-Transport-Security` header. The CSP is delivered in the document through `<meta http-equiv>`, not as a response header, so it will not appear in `curl` output.

---

## 4. Running the Automated Audits

Run these before you launch or after any non-trivial change.

```bash
# One-time: download the Playwright browsers
npx playwright install

# Full suite: builds the site, serves it, and runs all three engines
npm run test
```

The suite covers accessibility on every route in both themes, SEO and structured data, the CSP, fonts and images, PWA, touch targets, responsive overflow, mobile security, and content integrity.

**Size:** 12 spec files, 169 tests per engine, 507 in total. To check the current numbers, run `npx playwright test --list`. Do not quote counts from this document or from the other docs. They drift.

Useful variants:

```bash
npm run test -- --project=chromium        # one engine, which matches the CI gate
npm run test -- --reporter=list           # readable per-test output
npx playwright test tests/security.spec.ts  # one spec file
npx playwright show-report                # open the HTML report from the last run
```

If you see many WebKit failures about missing CSS, fonts, or the service worker, check for a stray preview server from a plain `npm run build`. Kill it and run `npm run test`, which builds correctly with the Playwright-only CSP flag.

**Two gotchas before you write new tests:**

- Never wait on `networkidle`. The service worker keeps a connection open, so the page never goes idle. Use `goto()` from `tests/helpers.ts`, which waits for `commit` and then an explicit selector.
- When toggling the `dark` class mid-test, apply `applyTheme()` first. It disables CSS transitions. Otherwise axe samples blended colours and reports contrast failures that do not exist.

---

## 5. Known Gaps (Operator Actions)

These are open items for the site owner. They are tracked, not forgotten.

| Gap | What to do |
| --- | --- |
| `/resume/resume.pdf` is missing; only `resume.pdf.sig` is present | Add the PDF at `public/resume/resume.pdf`. Then update `tests/content.spec.ts`, which asserts the absence and allow-lists it in the broken-link test. |
| `/resume/mayank_press_kit.zip` is missing (linked from the Speaking section) | Add the file, or remove the link from `src/components/sections/Speaking.astro`. |
| No analytics | Choose Cloudflare Web Analytics, Plausible, or GoatCounter. Uncomment the matching block in `Layout.astro` and add its CSP origin. |
| No search-console verification | Add the verification meta tag from Google Search Console or Bing Webmaster Tools, or verify with a DNS TXT record. |
| Recommendations section is hidden | Add real, attributable quotes (see §2.3). |
| Contact form depends on Web3Forms | If you change providers, update the form `action`, the access key, and both `connect-src` and `form-action` in `Layout.astro`. |

---

## 6. Troubleshooting

- **A page looks unstyled after a deploy.** The service worker serves network-first, so a hard refresh should fetch the new build. If not, check the `CACHE_NAME` in `public/sw.js`. Bump it when the precache changes.
- **A build fails on a blog post.** The frontmatter does not match the schema. Check that `pubDate` is a parseable date and `title` and `description` are present.
- **A new colour does not appear.** Check the shade is in 50–950. A runtime-added class also has to appear literally in some markup, or Tailwind does not emit it.
- **The CI test job fails on contrast.** A secondary text colour probably uses a banned pairing such as `text-slate-400 dark:text-slate-500`. See `DESIGN_SYSTEM.md` §10.
