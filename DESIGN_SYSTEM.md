# Design System & Information Architecture: MayankRajJaiswal.com

> **Status:** This document describes the implemented system. Section 10
> (Contrast Rules) and Section 11 (Interactive Component Requirements) are
> enforced by the Playwright suite, so read them before adding UI. Where a
> section describes something that is not built, it says so explicitly.

## 1. Information Architecture

The homepage is a single continuous scroll with its own section anchors. The rest of the site is a small set of real routes.

### 1.1 Homepage section order

Source of truth: `src/pages/index.astro`.

| # | Section | Anchor / component | Notes |
| --- | --- | --- | --- |
| 1 | Hero | `Hero.astro` | Headline, value proposition, portrait, primary CTA |
| 2 | About | `About.astro` | Professional summary, current focus |
| 3 | Experience | `Experience.astro` | Roles and achievements from `experience.ts` |
| 4 | Projects | `Projects.astro` | Project cards; detail pages at `/projects/<slug>/` |
| 5 | Research | `Research.astro` | Research areas and publications |
| 6 | PQC & Crypto-Agility | `PostQuantum.astro` (`#pqc`) | Four evidence-led PQC areas from `pqc.ts`, each linking to its article; a five-step migration strip |
| 7 | Mobile Security | `MobileSecurity.astro` (`#mobile-security`) | Knox, firmware integrity, Thales Ezio/OATH SDK, RASP layers |
| 8 | Security Simulator | `SecuritySimulator.astro` (`#simulator`) | Client-side FIDO2/WebAuthn and OAuth 2.0 walkthroughs |
| 9 | Recent Writing | `RecentWriting.astro` | Latest posts from the blog collection |
| 10 | Speaking | `Speaking.astro` | Engagements; links to a press kit that is not yet published |
| 11 | Gallery | `GalleryPreview.astro` (`#gallery`) | Eight featured photos in a 2-column (mobile) / 4-column grid; links to `/gallery/` |
| 12 | Media | `Media.astro` | Media and press appearances |
| 13 | Recognition | `Recognition.astro` | Advisory roles and recognition |
| 14 | Recommendations | `Testimonials.astro` | Renders only when `testimonials.ts` is non-empty |
| 15 | Certifications | `Certifications.astro` | Credentials and education |
| 16 | Timeline | `Timeline.astro` | Career journey |
| 17 | Contact | `Contact.astro` (`#contact`) | Web3Forms contact form plus direct contact links |

The footer (`Footer.astro`) is rendered after the sections.

### 1.2 Global navigation

Source of truth: `src/components/layout/Header.astro`.

- Logo (name) linking to `/`
- Desktop nav: About, Experience, Projects, Research, Mobile, Blog, Gallery, Contact
- Header "Contact" call-to-action button
- Mobile drawer (right-hand, 280 px) with the same links

The desktop nav highlights the section currently in view using an `IntersectionObserver`. The Blog link is active on any `/blog/` route.

### 1.3 Routes

`/` · `/blog/` · `/blog/<slug>/` · `/blog/tag/<tag>/` · `/projects/<slug>/` · `/now/` · `/uses/` · `/gallery/` · `/rss.xml` · `/404/`

### 1.4 Gallery

Source: `src/pages/gallery/index.astro`, `src/components/sections/GalleryPreview.astro`, data in `src/data/gallery.ts`.

- **Tiles** are 4:3, cropped at build time with `object-cover`, so mixed portrait and landscape originals read as one even grid. Mobile is 2 columns, tablet 3, desktop 4.
- **Captions** sit under each tile in `text-slate-600 dark:text-slate-400`, which is the secondary-text pair from §10. The tile's accessible name is "View photo N of M: caption".
- **Viewer** is a native `<dialog>` with a dark backdrop, a counter, Previous and Next buttons, and a caption. Arrow keys move through the set and wrap at both ends. Swipe moves on touch. Escape or a click outside closes it, and focus returns to the tile that opened it.
- **Hover** scales a tile by 3%. It is disabled under `prefers-reduced-motion`.
- **Homepage collage** shows the eight `featured` photos in a 2-column (mobile) and 4-column (desktop) grid, with a "View full gallery" link. It sits between Speaking and Media, and uses the slate-50 background like its neighbours.

Every route ends in a slash (`trailingSlash: 'always'`). `/404` without a slash is a real 404.

---

## 2. Wireframe & Layout Hierarchy

- **Container:** maximum width `7xl` (1280 px), so text stays readable on very wide screens.
- **Section rhythm:** generous vertical padding on desktop, with less on mobile. Sections use `py-16 sm:py-24 md:py-32`.
- **Grids:** CSS grid for card sets. Stack to one column on mobile and widen from `md`. Column counts vary by section, so copy the grid classes from the nearest similar section.
- **Hero portrait:** rendered in a 448 × 560 px box (4:5), with explicit dimensions so the layout does not shift as it loads.

---

## 3. Component Structure

There is **no shared component library**. Cards, buttons, and badges are styled with Tailwind utilities written in each section, following the project convention that utilities live in markup. Do not invent a shared `Card` or `Button` primitive without also migrating existing sections. Only the following reusable pieces exist:

- `Layout.astro`: `<head>`, CSP, theme script, frame-buster, JSON-LD, back-to-top button
- `BlogPostLayout.astro`: article shell for `/blog/<slug>/`
- `Header.astro`: sticky header, desktop nav, theme toggle, mobile drawer
- `Footer.astro`

When you add a new section, copy the surrounding pattern (padding, heading style, dark-mode pairings) from a neighbouring section rather than introducing new utility combinations.

---

## 4. Typography System

- **Primary (headings, UI, and body):** `Geist`, self-hosted as a variable font.
- **Monospace (code and technical tags):** `JetBrains Mono`, self-hosted as a variable font.

**Self-hosted variable fonts.** The `@font-face` rules are in `src/styles/global.css`, and the files are in `public/fonts/`. One variable file per family covers the whole 100–900 weight axis, with the latin subset only. Both together are about 69 KB. Every weight from `font-medium` to `font-extrabold` resolves from a single request with no third-party origin.

Fallbacks are the system UI stack (`system-ui`, `-apple-system`, `Segoe UI`, and so on). `font-display: swap` means a slow font never blocks first paint.

To change a family, update all three of these together: the `@font-face` rules in `global.css`, the `fontFamily` entries in `tailwind.config.mjs`, and the `preload` in `Layout.astro`. The `preload` covers Geist only. JetBrains Mono is not preloaded, because it appears below the fold.

**Scale as implemented:**

| Role | Classes (as used today) |
| --- | --- |
| Hero H1 | `text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1]` |
| Section H2 | `text-3xl md:text-4xl font-bold tracking-tight` |
| Sub-heading (H2 within a section, e.g. Now and Uses pages) | `text-xl font-bold` |
| Body | `text-base md:text-lg text-slate-600 dark:text-slate-300` |
| Small and meta text | `text-sm` plus a secondary-text pairing from §10 |

Match these existing classes rather than the values in older notes. Headings in the repo do not always use the same weight, so check a neighbouring section first.

---

## 5. Colour System

Designed to feel calm and precise: high contrast, minimal decoration. The palette is Tailwind's `slate` scale, restricted to shades 50–950 in `tailwind.config.mjs`, plus `blue` for the accent.

Dark mode is the default and is applied with the `dark` class (`darkMode: 'class'`). The theme is resolved before first paint from `localStorage` or the OS preference.

**Dark mode**

- Page background: `bg-slate-950` (`#020617`)
- Surface (cards, panels): `bg-slate-900` (`#0f172a`) with `border-slate-800`
- Primary text: `text-slate-50`
- Secondary text: `dark:text-slate-400` or lighter (see §10)
- Accent: `text-blue-500`, `bg-blue-600` for primary buttons

**Light mode**

- Page background: `bg-slate-50` (`#f8fafc`)
- Surface: `bg-white` with `border-slate-200`
- Primary text: `text-slate-900`
- Secondary text: `text-slate-600` (see §10)
- Accent: `text-blue-600`, `bg-blue-600`

The theme-colour meta tag is `#2563eb`.

---

## 6. Spacing System

- Tailwind's default scale.
- Generous whitespace to give a premium, enterprise feel.
- Grid gaps of `gap-6` to `gap-12`, depending on density.
- Paragraph spacing inside prose uses the typography plugin's defaults.

---

## 7. Motion

**Philosophy:** motion is purposeful and never decorative. There are no particle effects and no typing animations.

**What is implemented:**

- **Hover lift** on a small set of interactive cards: `hover:-translate-y-1` with a shadow increase. Cards must keep the same hover behaviour when added.
- **Transitions:** colour and shadow changes use `transition-colors` or `transition-all` with short durations (150–300 ms).
- **Mobile drawer:** slides in with `transition-transform duration-300 ease-out`.
- **Back-to-top button:** fades and slides up once the user scrolls past the hero. It toggles `opacity-0 translate-y-4` and `pointer-events-none`, and it is added and removed from JavaScript, so both classes must move together (see §10).

**What is not implemented:** there is **no** scroll-reveal animation on sections. Sections do not fade in or slide up as they enter the viewport, and the `IntersectionObserver` in use is for the navigation highlight only. Adding a reveal would be a new decision, so check with the owner first.

**Reduced motion.** `src/styles/global.css` contains a `prefers-reduced-motion: reduce` block that collapses animation and transition durations to near zero and disables smooth scrolling. Keep new animations behind the same media query or rely on that block.

---

## 8. Responsive Behaviour

- **Mobile first:** content stacks vertically by default.
- **Tablet (`md`, 768 px and up):** grids move to two columns, and headings step up in size.
- **Desktop:** the inline nav replaces the hamburger menu button. Breakpoints for each change are set in the component, so check the component before relying on a specific one.
- **Overflow:** the suite checks for horizontal overflow at eight widths from 320 px to 2560 px. Do not add fixed-width elements that exceed 320 px.
- **Touch targets:** at least 24 × 24 px (see §11).

---

## 9. Accessibility

- **Target:** WCAG 2.2 AA. The axe sweep runs on every route in both themes.
- **Landmarks and headings:** one `<h1>` per page. The hero `<h1>` is the visible headline, with an `sr-only` span carrying the full entity name. Do not revert it to a hidden `<h1>` with a styled paragraph beside it.
- **Skip link:** present on every page and tested.
- **Focus indicators:** interactive elements use Tailwind's `focus:` variants, such as `focus:ring-2` and `focus:ring-blue-500`. The codebase does **not** use `focus-visible:`, and `global.css` defines no global focus style. Keep this in mind when adding a control. Use `focus:` with a visible ring, because a control with `focus:outline-none` and no replacement ring is invisible to keyboard users.
- **Icon-only controls** carry an `aria-label`, for example the theme toggle ("Toggle Dark Mode") and the menu button ("Toggle Menu"). Some header controls use `aria-expanded` and `aria-controls` to expose state.
- **Reduced motion:** honoured globally (see §7).

---

## 10. Contrast Rules (enforced by tests)

The palette in §5 is safe for body copy, but small bold text is where WCAG 2.2 AA was actually failing. Follow these rules. `tests/accessibility.spec.ts` enforces them on every run.

**Minimum secondary-text pairings**

| Surface | Use | Do NOT use |
| --- | --- | --- |
| Light (`slate-50` / `white`) | `text-slate-600` | `text-slate-400`, `text-slate-500` |
| Dark (`slate-950` / `slate-900`) | `dark:text-slate-400` or lighter | `dark:text-slate-500`, `dark:text-slate-600` |
| Always-dark panels (e.g. the simulator console) | `text-slate-400` | `text-slate-500` |

Measured failures behind these rules: `slate-400` on `slate-50` is **2.45:1**, and `slate-500` on `white` is **2.56:1**. Both are well below the 4.5:1 requirement. Small bold uppercase labels were the most common offender, because their size and weight make them look subtler than they measure.

**Rules that are easy to get wrong**

1. **Always pair a light-mode colour with a `dark:` variant.** A bare `text-slate-600` is correct in light mode and unreadable in dark mode. The only exception is an element on a surface that is dark in *both* themes.
2. **When JavaScript toggles a colour or a utility, toggle the variant too.** Adding `text-slate-600` alone breaks dark mode, because `dark:text-slate-400` cannot be applied by adding a single class. Add and remove them together:

   ```js
   el.classList.add('text-slate-600', 'dark:text-slate-400');
   el.classList.remove('text-slate-600', 'dark:text-slate-400');
   ```

   Tailwind emits only classes it finds in scanned source, so any class added at runtime must also appear literally somewhere in the markup.

**Valid shades only.** `tailwind.config.mjs` defines `slate` 50–950. Anything else (`slate-750`, `blue-350`) compiles to nothing and fails silently, with no error and no style. Two such typos existed and were fixed.

**Enforced automatically.** `tests/accessibility.spec.ts` runs axe against every route in both themes, and it also searches the built markup for the banned pairings above. A regression fails CI instead of reaching production. The pairing `text-slate-400 dark:text-slate-500` was on six elements across the blog pages and the header before this guard existed.

---

## 11. Interactive Component Requirements

- **Off-screen panels must be `inert` while hidden.** Hiding a panel with `translate-x-full` alone leaves its controls in the tab order, so a keyboard user can tab into an invisible menu (WCAG 2.4.3 and 2.4.7). The mobile drawer is `inert` and `aria-hidden="true"` while closed, and both attributes are removed when it opens. The closed-drawer and focus-return behaviour is tested in `tests/mobile-drawer-a11y.spec.ts`.
- **Return focus before going `inert`.** On close, restore focus to the element that opened the panel, and do it *before* setting `inert`. WebKit clears focus the instant `inert` lands, which discards any later `.focus()` call.
- **Escape closes the drawer,** and Enter on the close control also closes it. Focus returns to the menu toggle in both cases.
- **Touch targets** are at least 24 × 24 px (WCAG 2.5.8). Inline text links inside a block of prose are exempt. Standalone buttons and icon controls are not. The target-size check is applied to specific selectors, not disabled wholesale.
- **Back-to-top button** is hidden visually with `opacity-0` and `pointer-events-none`. Those classes do **not** remove it from the tab order, so a keyboard user can focus an invisible button. Before you change how it appears, check that it is also out of the tab order while hidden, for example with `inert` or `hidden`. Keep its `aria-label` ("Back to Top").

---

**Status:** Describes the implemented site as of the current commit. Items listed as not implemented (section scroll reveal, shared component primitives) are deliberate omissions or open decisions, not oversights. For operational items, see the Known Gaps section of `HANDOVER.md` and the README.
