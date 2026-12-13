# AGENTS.md

This file defines conventions, context, and rules for AI agents (Claude Code, Cursor, Copilot, etc.) working on this repository.

## Project Overview

Andrew Dumitru's UX/product design portfolio, branded **Anatomy of Design** (wordmark `anatomy.of.design`; the independent practice of one designer, never imply a team) — a TypeScript React (Vite) single-page application deployed to GitHub Pages at `https://anatomyofdesign.studio/`. Official email: `AndrewDumitru@outlook.com`; do not introduce another address or purchase email hosting without Andrew's authorization.

## Shared session protocol

Read this file and the local `docs/handoff/` documents when available. Inspect Git status and identify the production and development branches before changes. Preserve existing work and follow approved decisions; do not repeat completed work. After substantial tasks, update the local handoff with actual tests, unresolved issues and next steps. Obtain Andrew's explicit approval before committing, pushing or deploying.

## Anatomy of Design (production)

The rebrand supersedes the indigo/lavender rules below where they conflict:

- **Palette:** see the Cobalt design system below. No gradient text (`.text-gradient` is a solid `#6D7079`, used for large second headline lines).
- **Wordmark:** `src/components/Wordmark.tsx` (`anatomy.of.design`). Brand name for labels/titles: "Anatomy of Design". Page titles: `<Page> · Anatomy of Design — Andrew Dumitru`.
- **Hero:** `src/sections/Hero.tsx` (large four-line headline on desktop) with the real-time Three.js sculpture, `src/components/hero/HeroSculpture.tsx` (wrapper + 2D still fallback) and `HeroSculptureScene.tsx` (raw three, one shader-displaced plane). The folds are a Gerstner-style table (`WAVES` in `src/lib/sculpture.ts`: each wave also pushes points sideways, so crests overlap). The vertex shader is generated from that table (`surfaceGlsl()`) and the still fallback evaluates the same `surfacePoint`, so edit the table only. Scene is lazy, pauses offscreen / hidden tab, is still under reduced motion, disposes on unmount, DPR capped. The old `HeroWorkspace*` files are unused but kept for reversibility.
- **Selected Work:** `src/sections/Work.tsx` is a two-column, two-row grid of four art-directed project showcases (`selectedWork` in `src/data/work.ts`, reading order: Backwater Journal, Bayvelto / Afterglow Cinema, Wovenward; one column on phones), followed by a quieter three-column secondary grid for Porchlight, AIC Museum Experience and Typography Systems (one column below 40rem; two columns through md). There are no carousel controls. Backwater's map credit stays under the featured grid. Statuses ("Released product", "Personal concept") come from `work-folders.ts`; never change them in the art. The old carousel, `FeaturedProject`, `ProjectFolderCard` and `FolderPaper*` are unused.
- **Project showcase** (`src/components/work/showcase/`): `ProjectShowcase.tsx` is the reusable card (the whole card is one link; the stage is `aria-hidden`, and a visually hidden line carries a preview description), `art.tsx` holds each project's composition, `useShowcaseMotion.ts` the pointer motion, `.sc-*` in `index.css` the styles. A stage is a 16:9 box (4:3 below 40rem) laid out in `cqw` (1 = 1% of its width) with independent layers: background, type, devices, framed cards and art plates, and paper pages. Motion is transform-only and outside React: on a fine pointer with motion allowed the stage tilts ~2deg and layers drift by `data-depth`, easing back to rest on leave; hover lifts devices and nudges the arrow. Touch, keyboard and reduced motion (system or footer toggle) get the static composition. No extra canvases or animation libraries.
- **Showcase art rules:** use only each project's real captures, built into `public/projects/showcase/` by `scripts/showcase-assets.py` (resized copies; originals are never touched). Each card uses its own palette and typeface (Backwater: forest, cream, gold, Newsreader; Bayvelto: its blue/navy, Sora; Afterglow: midnight/lavender, Space Grotesk, a cinema "what's on" app and not a streaming service; Wovenward: linen, clay, Newsreader). Copy on the art is limited to the project name and plain descriptors from its own case study. Add a project by adding an entry to `showcaseArt` in `art.tsx`.
- **Nav:** Work · Services · About · Contact (no CTA pill, no theme toggle: the site has no dark mode). Section links (nav, hero CTAs, footer) point at `#/?section=<id>` and keep their click handler, so a modified click (Ctrl/Cmd/Shift, middle) opens a new tab that lands on the section (`ScrollManager` reads the query on a fresh load).
- **Hero copy:** eyebrow "UX/UI Designer — Independent Design Practice", CTAs "Explore my work" (Work) and "Start a project" (Contact section); the attribution uses a non-breaking space so "Andrew Dumitru" stays together. Regenerate `public/og-image.png` (`scripts/og-image.mjs`) after any hero copy change.
- Case studies keep their own palettes and typefaces.
- **Full-page captures:** the header is `position: fixed; top: 0`. A fullPage screenshot taken while scrolled down paints it at the scroll offset (it looks like it sits by Contact). Scroll to the top before capturing.

### Cobalt design system (approved Dec 2026)

| Token | Value | Tailwind | Use |
|---|---|---|---|
| Background | `#F5F3EE` | `bg-bg` | page |
| Ink | `#17191E` | `text-text-primary`, `ink` | headings, body, borders (`border-ink/10`) |
| Secondary | `#6D7079` | `text-text-tone` | **large type and the logotype only**: it is 4.46:1 on the page, just under AA for small text |
| Secondary, small text | `#52555E` / `#63666F` | `text-text-secondary` / `text-text-muted` | darker steps of the same hue for body and small text (AA) |
| Cobalt Blue | `#234CC7` | `accent`, `cobalt` | primary CTA fill, links, active/hover states, "design" in the wordmark, "Meaningful experiences.", focus rings, service-illustration accents |
| Soft Cobalt | `#DEE6FA` | `accent-highlight`, `cobalt-soft`, `lavender` | tints: footer panel, illustration plates, secondary-CTA hover, selection |
| Deep Cobalt | `#19399D` | `accent-dim`, `cobalt-deep` | hover/pressed, text on Soft Cobalt |
| White | `#FFFFFF` | `white` | text on cobalt (7.2:1), surfaces |

- Use cobalt selectively: one cobalt headline line per view, CTAs, nav states, carousel controls, small marks. Never as a large text block; never recolour a project's own artwork or identity (case studies keep their own palettes).
- Primary CTA: cobalt fill, white text. Secondary CTA: cobalt outline and text, Soft Cobalt hover.
- The hero sculpture (`PALETTE` in `src/lib/sculpture.ts`): navy `#091230` shadows, deep cobalt, cobalt, silver `#D4DAE6` highlights. The shader and the still fallback share it.
- Hero headline is two lines from 1280px up (`xl`), natural wrapping below. Check it still clears the sculpture's fade after changing either.
- **Screenshots:** the hero/Work images and About photos are `loading="lazy"`. Before a full-page capture, scroll the page to the bottom in steps, wait until every `img.complete`, then scroll back to the top (the header is fixed). Don't disable lazy loading for captures.

## Tech Stack

| Layer | Choice |
|---|---|
| Language | TypeScript (strict) |
| Framework | React 18 + Vite |
| Styling | Tailwind CSS v3 |
| Animation | Framer Motion |
| 3D | Three.js + React Three Fiber **v8** (React 18 line; do not bump to v9, it needs React 19) |
| Icons | Phosphor Icons (`@phosphor-icons/react`) |
| Font | Cabinet Grotesk (headings) + Geist (body) |
| Deployment | GitHub Pages via `gh-pages` package |

## Design System (taste-skill)

This project follows the [taste-skill](https://github.com/Leonxlnx/taste-skill) design system. See `SKILL.md` in the root for full rules.

**Active settings:**
- `DESIGN_VARIANCE = 8` — Asymmetric, experimental layouts
- `MOTION_INTENSITY = 6` — Scroll reveals, spring physics
- `VISUAL_DENSITY = 3` — Spacious, letting work breathe

**Non-negotiable rules:**
- Headlines: Cabinet Grotesk, tight tracking, fluid `clamp()` sizes tuned per section (see `src/sections/Hero.tsx`)
- One accent family: **Cobalt Blue** (see Cobalt design system below) — no visual chaos
- Centered hero sections are BANNED (variance > 4)
- AI purple (`#8B5CF6`) and the old indigo (`#4F46E5`) are FORBIDDEN
- Animations ONLY use `transform` and `opacity` (GPU-accelerated)
- `min-h-[100dvh]` instead of `h-screen`
- No emojis — Phosphor icons only
- Light theme: ivory background `#F5F3EE`, white surfaces, ink `#17191E`. `lavender-*` tokens are now Soft Cobalt tints (footer panel, illustration plates)
- Tinted shadows (warm ink-tinted, e.g. `rgba(40,36,28,…)`, never pure black)
- When motion > 5: Framer Motion `useMotionValue` + spring physics (`stiffness: 100, damping: 20`)

## Creative Direction: Tactile Digital Workspace

The approved homepage uses a minimal editorial base (Cabinet Grotesk, Geist, off-white, dark type, one cobalt accent) plus composed, interactive depth that shows the real work of a product designer. The creative redesign is complete; do not reopen it without Andrew's request.

- **Do:** layered interfaces, subtle depth, soft tinted shadows, restrained colour, deliberate composition, real project screenshots and real design tokens.
- **Don't:** heavy gradients, glassmorphism, glows, generic SaaS/agency patterns, random abstract 3D, floating software logos, perpetual floating/spinning, over-rounded cards everywhere, invented interfaces or claims.
- Three.js is a tool, not a requirement: use CSS transforms when they give the same result.

### Staged redesign plan

Work proceeds one stage at a time; each stage is reviewed by the owner before the next starts. Never commit, push or deploy without explicit approval.

| Stage | Scope | Status |
|---|---|---|
| A | Hero copy + layout, navigation (Work · About · Start a project), hero Three.js workspace | Approved |
| B | Services ("How I can help") layout, copy, illustrations, interactions | Approved (CSS 3D only — no WebGL in Services) |
| C | Featured Backwater Journal presentation + remaining five project folders | Approved |
| D | Homepage About preview, Contact, Footer | Approved |
| E | Responsive, accessibility (WCAG 2.2 AA target), performance QA | In review |

### Decorative 3D pattern (hero, work folders, contact, About)

Services illustrations are deliberately CSS 3D, not WebGL: `src/components/services/ServicePlate.tsx` (play-once trigger, spring pointer tilt) + `ServiceIllustrations.tsx` (sizes in `em` against a 1cqw root, so 1em = 1% of the plate width; offsets on an element with its own font size use that size's em).

- A complete HTML/SVG/canvas composition always renders first and is what phones, touch, reduced motion and WebGL failures keep.
- The R3F scene is `React.lazy`-loaded only on eligible desktops, wrapped in `WebGLBoundary` (+ `WebGLFailSignal`), renders on demand (`frameloop="demand"`), caps DPR at 1.5, pauses offscreen (IntersectionObserver) and while the tab is hidden (`usePageVisible`), disposes its geometries/materials/textures, and is `aria-hidden` with `pointer-events: none`.
- The featured Backwater Journal presentation (`src/components/work/FeaturedProject.tsx`, copy in `src/data/work.ts`) is CSS perspective only; its release facts and App Store link come from `src/data/backwater-release.ts`, the single source shared with the case study. Folder types (`kind` in `src/data/work-folders.ts`) come from each case study's own eyebrow.
- Shared poses live in `src/lib/` so the HTML and 3D versions match exactly at hand-off. The hero workspace (`src/components/hero/HeroWorkspace*.tsx`, `src/lib/heroWorkspace.ts`) paints each panel once into a `<canvas>` that both versions display.
- Respect both `prefers-reduced-motion` and the footer's "Reduce motion" toggle via `useReducedMotionPreference()`.
- `App.tsx` owns the only `MotionConfig` (`'always'` when the footer toggle is on, otherwise `'user'` for the system setting). Pages and components must not add their own `MotionConfig`: it overrides the toggle.
- Scroll reveals use `useReveal()` (`src/hooks/useReveal.ts`): content is shown from the start under reduced motion or without IntersectionObserver, and print CSS forces it visible. Never leave essential content dependent on an animation firing.
- Guard every `new IntersectionObserver` with `'IntersectionObserver' in window`.

### Homepage structure (current)

`src/App.tsx` renders the homepage eagerly: Hero → Work (four featured showcases plus three secondary showcases, arranged 2–2–3 on desktop) → Services → AboutPreview → Contact, with Navbar and Footer. The About page and the case-study route are `React.lazy` routes, so the homepage doesn't download them.

- Copy lives in `src/data/`: `hero.ts`, `services.ts`, `work.ts`, `work-folders.ts`, `about.ts` (`aboutPreview`), `contact.ts`.
- **Backwater Journal screenshots:** the product-tour screens in `public/projects/backwater-journal/` are byte-identical to the website's `images/app/`. All except Explore are the pre-1.0 captures from July 2026 (the New Catch form shows Jul 6); Explore was recaptured after 1.1.0. No 1.2.0 screenshots exist yet: never caption these as showing the latest release.
- **Backwater Journal walkthrough:** `public/projects/backwater-journal/walkthrough/` holds the approved 1.2.0 walkthrough (landscape 1920×1080 and vertical 1080×1920, plus posters), copied unchanged from `UX Projects/Backwater Journal/Walkthrough Video 1.2.0/draft-v2/`. It is Android-emulator footage of the development build; keep that disclosure. Never copy the unredacted `raw-android-emulator/` clips into the portfolio. `ResponsiveWalkthrough.tsx` loads only the matching poster until Play, then only the matching video.
- **Manually maintained release facts:** `src/data/backwater-release.ts` is the only place Backwater Journal's release date, latest version, price and App Store link are written. Update it (and its `verifiedOn` date) by hand when a version ships; both the homepage and the case study read from it.
- Colour tokens: body text uses `text-primary` / `text-secondary`; `text-muted` (#6B6B6B) is the lightest grey allowed for text (AA on the page and the lavender footer).

### Metadata and SEO

- `index.html` holds the title, description, canonical URL and Open Graph / Twitter tags. Pages set `document.title` on mount and restore it on unmount.
- `public/og-image.png` (1200 × 630) is captured from the real hero by `scripts/og-image.mjs`; regenerate it after hero changes. Social networks don't accept SVG previews.
- Hash routing means crawlers see a single document; only the homepage URL is indexable as its own page. Changing that would need a router/hosting change, which is out of scope.

## File Structure

```
src/
  components/      # Reusable UI components
  sections/        # Homepage sections (Hero, Services, Work, Contact)
  pages/           # About page and case study pages
  data/            # Static content (copy, projects, case studies)
  hooks/           # Custom React hooks
  lib/             # Utility functions
  types/           # TypeScript interfaces
  App.tsx
  main.tsx
  index.css
```

## Coding Conventions

- **React**: Default to functional components. Use Server-friendly patterns.
- **State**: `useState`/`useReducer` for local state; no global state library needed for this static site.
- **TypeScript**: Strict mode on. No `any`. Prefer `interface` for object shapes.
- **CSS classes**: Tailwind utility classes. No inline styles except for Framer Motion dynamic values.
- **Imports**: Absolute imports via `@/` alias (configured in `tsconfig.json` and `vite.config.ts`).
- **Naming**: PascalCase for components and their files, camelCase for functions/variables and `lib/` files, kebab-case for multi-word `data/` files.
- **Assets**: never modify source screenshots or photos; generate derivatives with a script in `scripts/` (e.g. `scripts/hero-assets.py`, `scripts/about-assets.py`).

## GitHub Pages

- Production: `https://anatomyofdesign.studio/` (GoDaddy DNS, GitHub Pages repository `Adumitru195/Portfolio`; custom domain launched December 12, 2026). The old `https://adumitru195.github.io/Portfolio/` is a compatibility URL.
- Vite base: `/`. Preserve `HashRouter` and existing `#/project/<id>` links unless Andrew approves a routing change.
- Deploy command: `npm run deploy` (runs the production build, then `gh-pages -d dist`); deploy only with Andrew's explicit approval.
- Build output: `dist/`
- `public/CNAME` must contain `anatomyofdesign.studio` and be present in `dist/CNAME` on every branch-based deployment.
- GitHub Pages custom domain is configured on the Portfolio repository, with Enforce HTTPS enabled. Do not change DNS or Pages settings without authorization.
- The `gh-pages` branch is auto-managed — never edit it manually.

## Content Updates

Portfolio content lives in `src/data/`. To update project info, experience, or bio, edit those files — **do not** hardcode content in components.

## Projects

This is a **UX portfolio** with seven case studies (`src/data/projects.ts`, routes `#/project/<id>`). **Backwater Journal is the flagship**: a released iOS product designed and built end to end. Clearly distinguish released products, concept work and academic work, using each project's own information.

| Project               | Type and assets                                                                          |
|-----------------------|-----------------------------------------------------------------------------------------|
| Backwater Journal     | Released iOS app (product strategy, UX/UI, development, release). Assets in `public/projects/backwater-journal/`. Green identity (Forest `#20382F`) |
| Bayvelto              | `UX Projects/Bayvelto/` — independent automotive shop-operations SaaS concept (V1.1). Second in the Work gallery, after Backwater. Captures, brand board, walkthrough and the standalone demo come from `scripts/bayvelto-case-study-assets.py` into `public/projects/bayvelto/`. The demo (`demo/index.html`, copied with one patch that turns its storage-unavailable notice into an in-flow banner; text and logic unchanged) is embedded on request in an iframe sandboxed without `allow-same-origin`, so it can't touch the portfolio's storage; its own tab uses `bayvelto.*` keys. Fictional data and simulated payments; no interviews or participant testing: never claim either. Public AI wording is fixed: see the case study's opening note and credit |
| AIC Museum Experience | Academic group project, UXD 260 Research & Evaluation, DePaul University. Assets in `public/projects/aic-museum-experience/` |
| Porchlight            | `UX Projects/Porchlight/` — rental discovery redesign of Arcadian Homes; case study PDF, wireframe board, screenshots |
| Afterglow Cinema      | `UX Projects/Afterglow Cinema/` — midnight/lavender cinema app; screenshots and motion demo captured from it. The case study PDF still shows the old charcoal/amber theme, so its download link is removed until it is regenerated. Film artwork is unlicensed: see its `docs/ASSET-SOURCES.md` before publishing |
| Wovenward             | `UX Projects/Wovenward/` — responsive clothing shop (replaces The Sustained Company); case study PDF, supplied wireframe board (kept unchanged) and corrected wireframes from `scripts/wovenward-wireframes.py`. Old `/project/sustained-company` redirects to `/project/wovenward` |
| Typography Systems    | Editorial design and typography studies (two books). Assets from `scripts/typography-systems-assets.py` |

Porchlight, Wovenward and Bayvelto are untested with users: never invent participants, findings or metrics for them. Never invent clients, testimonials, credentials or business results anywhere.

Project thumbnails are copied to `public/projects/` and referenced in `src/data/projects.ts`.

## Agent Rules

1. **Never truncate code** — output complete implementations
2. **Never use placeholder comments** (`// ...`, `// TODO`) in deliverables
3. **Always implement all states** — loading, empty, error, and success
4. **Never center the hero section**
5. **Never introduce `h-screen`** — use `min-h-[100dvh]`
6. **Always use semantic HTML** — `<nav>`, `<main>`, `<article>`, `<section>`, etc.
7. **Run `npm run build`** after changes to confirm no TypeScript errors
8. **Keep `SKILL.md` in project root** — reference it when generating new UI
9. **This is a UX portfolio** — tone is thoughtful, confident, design-focused
10. **Backwater Journal is the flagship case study** — do not duplicate it in both the featured presentation and the folder grid
11. **Do not modify individual case study content** without the owner's authorization
12. **Never commit, push or deploy** without the owner's explicit approval

## Future Improvements

### Individual case-study SEO (hash routing) — not yet scheduled

**Current limitation.** The site uses `HashRouter`, so every page is a fragment of one document: `/#/about`, `/#/project/backwater-journal`, and so on. Search engines ignore the part after `#`, which means:

- Only the homepage URL (`https://anatomyofdesign.studio/`) is indexable. The About page and the seven case studies cannot rank or appear as separate search results.
- Every route shares the same `<title>`, meta description and Open Graph tags from `index.html` when crawled or shared. Titles set by pages at runtime (`document.title`) aren't seen by most crawlers or link-preview bots, so a shared case-study link previews as the homepage.
- A sitemap cannot usefully list the hash-based case studies as separate indexable pages.

**Why it's hash routing today.** GitHub Pages serves static files with no server-side rewrites, and hash routes always load `index.html`, so deep links and refreshes never 404.

**Possible approaches (each needs a deliberate decision; don't change routing without one):**

1. **Pre-rendered static pages.** Switch to `BrowserRouter` at the domain root and generate a real HTML file per route at build time (for example with a Vite prerender/SSG step), each with its own title, description, canonical URL and Open Graph image. Add a `404.html` fallback for anything not pre-rendered.
2. **Lightweight share pages.** Keep the hash routes, and add static HTML stubs (e.g. `/work/backwater-journal/`) that carry the correct metadata for search engines and link previews, then forward visitors to the matching hash route.
3. **Hosting with rewrites.** Move to a host that supports history-API fallbacks, then use `BrowserRouter` with per-route metadata.

Status (8 Dec 2026): still unchanged, and deliberately left so when Bayvelto was added. Like the other case studies, a shared `#/project/bayvelto` link previews with the homepage title, description and `og-image.png`. Treat this as one portfolio-wide future improvement, not a per-project fix.

Whichever is chosen must keep existing `#/project/<id>` links working (redirect them), keep ScrollManager's scroll restoration, and give each case study its own preview image.

## Common Tasks

| Task | Command |
|------|---------|
| Start dev server | `npm run dev` |
| Build for production | `npm run build` |
| Deploy to GitHub Pages | `npm run deploy` |
| Preview build locally | `npm run preview` |

## Testing

Browser regression checks live in `tests/regression/` (Playwright, run with `node tests/regression/run-all.mjs` against a production preview on :4199; see its README for setup). There are no unit tests yet. If unit tests are added:
- Use **Vitest** (matches Vite ecosystem)
- Place tests alongside source files with `.test.ts` or `.test.tsx` suffix
- Run tests with `npm run test`
- Include unit tests for utility functions in `src/lib/`

## Debugging

**Common issues:**
- **Blank page after deploy**: Check that base URL in `vite.config.ts` is set to `/` and `dist/CNAME` contains the custom domain.
- **Missing images**: Ensure project thumbnails are in `public/projects/`, not `src/`
- **TypeScript errors**: Run `npm run build` to see full error details
- **Font not loading**: Cabinet Grotesk (Fontshare) and Geist (Google Fonts) are linked from `index.html`, not imported in CSS
- **New Tailwind tokens not applying**: restart the dev server after editing `tailwind.config.js`
- **Sections blank in a full-page screenshot**: scroll reveals only fire when scrolled into view; scroll the page first (or emulate reduced motion) before capturing

## Anti-patterns

- Do NOT use `h-screen` — use `min-h-[100dvh]` for mobile viewport issues
- Do NOT hardcode content in components — edit files in `src/data/` instead
- Do NOT use placeholder comments like `// ...` or `// TODO`
- Do NOT center hero sections — use asymmetric layouts per design variance rule
- Do NOT use pure black shadows — use tinted shadows matching background hue
