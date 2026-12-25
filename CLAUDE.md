# CLAUDE.md

Working notes for `www.mjaiswal.com`: an Astro 5 + Tailwind 3 static site deployed to GitHub Pages, with a Playwright suite that gates every deploy. Read `DESIGN_SYSTEM.md` §10–11 before touching UI, and `README.md` for the product-level picture.

Counts quoted in these notes go stale. Re-derive them with `npx playwright test --list` rather than trusting a number written here.

## Commands

```bash
npm run dev                          # dev server on :4321
npm run build                        # static build to dist/ (PUBLIC_PLAYWRIGHT unset → production CSP)
npm run preview                      # serve dist/ over plain HTTP — see the WebKit constraint below
npm run test                         # full suite, Chromium + Firefox + WebKit
npm run test -- --project=chromium   # single engine while iterating (matches CI)
npx playwright test --list           # enumerate tests per engine (the source of truth for counts)
npx playwright test tests/<spec>.ts  # one spec file
npx playwright show-report           # HTML report from the last run
node scripts/generate-images.mjs     # after replacing public/images/mayank-portrait.jpg
```

`npm run test` builds with `PUBLIC_PLAYWRIGHT=1` and serves on :4321 automatically. Do not start a server yourself. Local retries are 1 and CI retries are 2; `workers` is 4 locally and 1 in CI.

Node 24 is required for CI parity (Astro 5.18.2 accepts 18.20.8, 20.3+, or 22+).

## Architecture

- **Content lives in `src/data/*.ts`**, not in components. Section components read from these files. Current files: `experience`, `projects`, `case-studies`, `certifications`, `research`, `pqc`, `speaking`, `media`, `recognition`, `mobile-security`, `timeline`, and `testimonials` (seeded empty).
- **Blog posts** are MDX in `src/content/blog/`, validated by the Zod schema in `src/content/config.ts`. A malformed frontmatter block fails the build. `astro.config.mjs` reads `pubDate`/`updatedDate` with plain `fs` to set sitemap `<lastmod>`, so frontmatter dates must stay in `YYYY-MM-DD` form.
- **Routes:** `/`, `/blog/`, `/blog/<slug>/`, `/blog/tag/<tag>/`, `/projects/<slug>/`, `/now/`, `/uses/`, `/gallery/`, `/rss.xml`, `/404/`. Sitemap excludes `/404/`.
- **Gallery photos** are files in `src/assets/gallery/`, described by `src/data/gallery.ts` (file, alt, caption, category, `featured`). `src/data/gallery-images.ts` globs the folder with `import.meta.glob`, so only images imported through `astro:assets` are optimised. Never reference gallery photos from `public/`. Masters are 2000 px JPEG; Astro generates the AVIF/WebP sizes. Exactly eight items must be `featured`, which feeds the homepage collage. `tests/gallery.spec.ts` checks that every file is listed, every entry has alt text and a caption, and the image byte budget holds.
- **`src/layouts/Layout.astro`** owns `<head>`: meta and Open Graph tags, the CSP (`cspDirectives` array), the blocking theme script, the frame-buster, the portrait preload, and JSON-LD. The homepage emits `ProfilePage` with the `Person` as `mainEntity`, not a bare `Person`. Article pages emit `TechArticle`, with `about` entities derived from tags.
- **Homepage composition** is in `src/pages/index.astro`. Testimonials is mounted but renders nothing while its data is empty.
- **Interactivity** is inline `<script is:inline>` in components: theme toggle, header scroll-spy, mobile drawer, security simulator, contact-form state. There is no bundler-processed client JS.
- **Service worker** (`public/sw.js`) is network-first with a small precache. `tests/code-quality.spec.ts` checks that the precache list has no un-slashed routes and no unused assets. Bump `CACHE_NAME` when changing what it caches.

## Non-obvious constraints

**GitHub Pages cannot send custom response headers.** `vercel.json` and `public/_headers` are committed but **inert**. The live CSP is the `<meta http-equiv>` in `Layout.astro`. Clickjacking protection is an inline frame-buster, because `frame-ancestors` and `X-Frame-Options` are ignored in `<meta>`. If you edit security policy, edit `Layout.astro`. Keep the other two files identical in directive content anyway: `code-quality.spec.ts` asserts that the directive set matches across all three, so a host migration is a one-line change.

**Every new external origin is a three-part change.** Adding a script, font, image, or connect target means: (1) extend the matching directive in `Layout.astro`; (2) mirror it in `vercel.json` and `public/_headers`; (3) confirm `performance-assets.spec.ts` still passes, since it asserts no third-party origins are contacted on page load. The only sanctioned exception is the contact form's submit POST to `https://api.web3forms.com` (`connect-src` and `form-action`). Do not add anything that loads on page view.

**`upgrade-insecure-requests` must stay production-only.** It rewrites `http://` to `https://`, which breaks `astro dev` and `astro preview` (plain HTTP on localhost): WebKit honours the upgrade, cannot reach `https://localhost:4321`, and the page renders with no CSS, no fonts, and no service worker. Chromium and Firefox exempt localhost, so the breakage is **invisible** there. The directive is gated on `import.meta.env.PUBLIC_PLAYWRIGHT`, which `playwright.config.ts` sets via `webServer.env`. `astro preview` builds in PROD mode, so `import.meta.env.PROD` cannot tell it apart from a real deploy. `security.spec.ts` builds without the flag to prove production still gets the directive.

**Trailing slashes are mandatory.** `trailingSlash: 'always'` is set because GitHub Pages 301-redirects `/blog/foo` → `/blog/foo/`. Every internal link needs the slash, including markdown links inside `.mdx` posts. `/404` without a slash is a genuine 404. The route is `/404/`.

**Only `PUBLIC_`-prefixed env vars reach `import.meta.env`** in Astro.

**Windows shells reject `VAR=value cmd`.** Use Playwright's `webServer.env` or `cross-env` instead of inline assignment. Developers here use Git Bash and PowerShell, so avoid POSIX-only inline env syntax in scripts and docs.

**Tailwind shades are enumerated 50–950 in `tailwind.config.mjs`.** A class naming a shade outside that set (`slate-750`, `blue-350`) compiles to nothing and fails *silently*: no build error, no applied style. Verify the shade exists if a colour does not apply.

**Runtime class toggling must include the `dark:` variant.** Adding `text-slate-600` from JavaScript without `dark:text-slate-400` breaks dark mode. Tailwind only emits classes it finds in scanned source, so a class added at runtime must also appear literally in markup somewhere.

**The gallery viewer is a native `<dialog>` opened with `showModal()`.** The browser makes the rest of the page inert, so focus is restored to the opening tile in the dialog's `close` event, after the page is interactive again. Restoring it earlier, while the dialog is still open, loses focus.

**Order matters when hiding a panel:** restore focus *before* setting `inert`. WebKit clears focus the moment `inert` lands and discards a later `.focus()` call.

## Testing

**12 spec files, 169 tests per engine, 507 total** (`npx playwright test --list`). Shared utilities live in `tests/helpers.ts`: use `goto()`, `applyTheme()`, `ALL_PAGES`, and `THEMES` rather than re-rolling navigation or theme switching.

| Spec | Guards |
| --- | --- |
| `accessibility.spec.ts` | WCAG 2.2 AA axe sweep, both themes, banned colour pairings, heading hierarchy, keyboard operability |
| `seo-schema.spec.ts` | Meta uniqueness, canonicals, JSON-LD graphs, ORCID checksum, sitemap, RSS order, redirect-free links, anchor targets |
| `security.spec.ts` | CSP meta on every page, zero CSP violations, JS under CSP, production-only `upgrade-insecure-requests`, frame-buster, `security.txt`, form hardening |
| `performance-assets.spec.ts` | No third-party origins on load, zero external script bundles, font and image budgets, AVIF/WebP negotiation |
| `pwa-touch-targets.spec.ts` | 24px targets (WCAG 2.5.8), overflow at eight widths 320→2560px, manifest and icons, service worker |
| `mobile-drawer-a11y.spec.ts` | Drawer `inert` when closed; focus returns to toggle on Enter and Escape |
| `content.spec.ts` | No placeholder text, post depth, frontmatter validity, duplicate-H1 guard, testimonials, licence claims |
| `code-quality.spec.ts` | Static source checks: CSP parity across three files, dead listeners, precache list, print stylesheet, SVG and inline-script rules |
| `mobile-security.spec.ts` | Mobile Security section, its case studies, its blog posts, its schema |
| `pqc.spec.ts` | PQC section placement and card links, PQC topics in Person `knowsAbout`, removed credential, hero chip, no visible "expert" |
| `new-features.spec.ts` | Case studies, book and scholarly-article schema, Media and Recognition, Now/Uses, tag archives, content accuracy |

Gotchas, all of which have bitten this project:

- **Never `waitUntil: 'networkidle'` or `'load'` for navigation.** The service worker holds a connection open, so the page never goes idle and the test times out. `goto()` uses `'commit'` plus an explicit wait. Note that `performance-assets.spec.ts` calls `waitForLoadState('load')` in one place. Keep that to the existing test and do not copy it.
- **Disable CSS transitions before asserting colour.** Otherwise axe samples mid-transition blended values and reports contrast failures that exist in neither theme. `applyTheme()` handles it.
- **WebKit does not keep focus on a mouse-clicked `<button>`,** and does not put links in sequential tab order by default. Assert keyboard behaviour via `.focus()` / `Enter` / `Escape`, not by pressing Tab and expecting a link.
- **Playwright contexts do not persist service-worker registrations.** `getRegistrations()` returns `[]` and `serviceWorker.ready` never settles even when registration succeeded. Assert on the `register()` promise instead.
- **A swallowed `.catch(() => {})` on a click can wedge the page handle.** It produced a hang that looked like a CSP failure but was purely test-side. Let click errors surface.
- **Don't leave a preview server running from a plain `npm run build`.** Playwright reuses it, and that `dist/` still has `upgrade-insecure-requests`, so every WebKit test fails with a "no CSS" symptom that mimics a real bug. `npm test` alone always builds correctly. `reuseExistingServer` is on locally, so kill stray previews first.
- `target-size` is asserted separately from the main axe sweep, applying the WCAG 2.5.8 inline-text-link exception to specific selectors rather than disabling the rule wholesale.

## Conventions

- Astro components only; no React or Vue. Interactivity is inline `<script is:inline>`.
- Tailwind utilities in markup. Avoid separate CSS files beyond `src/styles/global.css`.
- Every light-mode text colour needs a `dark:` counterpart.
- Comment the *why*, not the *what*. Match the existing density, which is sparse.
- Commit messages follow Conventional Commits (`feat:`, `fix:`, `ci:`, `refactor`), as in recent history.

## Deployment

Push to `main` triggers `.github/workflows/deploy.yml`, which runs `test` → `build` → `deploy`.

- **`test` is a gate** (20-minute timeout). It runs `npm ci`, a non-blocking `npm audit --audit-level=high`, a workaround that removes a stale Google Chrome apt source (runner-images #14708), `npx playwright install --with-deps chromium`, and `npx playwright test --project=chromium`. A failing accessibility, SEO, or CSP check blocks the deploy.
- **`build`** uses `withastro/action@v6` with Node 24. It includes hidden files so `/.well-known/security.txt` is deployed.
- **`deploy`** runs only on pushes to `main`. Pull requests run test and build but never deploy.
- CI installs **Chromium only**, for speed. Run all three engines locally before pushing, because WebKit has repeatedly caught issues the others miss.

## Design & content constraints

- **Contrast:** see `DESIGN_SYSTEM.md` §10. `text-slate-400 dark:text-slate-500` fails in *both* themes (2.56:1 / 4.23:1) and is banned by a test. Use `text-slate-600 dark:text-slate-400` for secondary text.
- **Blog posts must not restate their title as a level-one Markdown heading (`#`).** The layout already renders it as the `<h1>`, so doing so creates a duplicate H1.
- **The hero `<h1>` is the visible headline**, with an `sr-only` span carrying the entity name. Don't revert it to a hidden `<h1>` plus a styled `<p>`.
- **Testimonials are real or absent.** `src/data/testimonials.ts` is seeded empty and the section auto-hides. Never invent quotes or attributions.
- **`sameAs` targets must be verifiable.** An ORCID failing its ISO 7064 MOD 11-2 checksum was live here, and `orcid.org` returns HTTP 200 even for non-existent iDs, so a link check will not catch it. `seo-schema.spec.ts` validates the checksum. No ORCID is currently published.
- **Contact form:** Web3Forms access key is a public client key by design. The honeypot field `botcheck` must stay in the form. Don't remove it when restyling.
- **Placeholders never ship.** Search-console tags with `YOUR_..._KEY_HERE` values were removed for this reason. `content.spec.ts` guards against placeholder text.

## Known gaps (do not "fix" silently)

- `/resume/resume.pdf` is absent; only its `.sig` is present. `tests/content.spec.ts` asserts this and allow-lists it in the broken-link test. Add the PDF and update that test together.
- `/resume/mayank_press_kit.zip` is linked from `Speaking.astro` and absent.
- No analytics provider is enabled. The commented block in `Layout.astro` shows the CSP changes each option needs.

## Documentation

`README.md` is the product-level overview. `DESIGN_SYSTEM.md` covers IA, typography, colour and interaction rules. `HANDOVER.md` is the owner's operating guide and repeats some counts that drift, so cross-check it against `npx playwright test --list` before quoting it.
