# Phase A — Component selection and implementation plan

**Status:** Plan only. No file edits until this plan is approved.  
**Scope:** Nav, tech carousel, scroll stack; comparison vs approved strategy and exact file list.

---

## 1. Current implementations (summary)

### 1.1 CardNav

- **What it is:** Custom fixed nav with optional logo, hamburger toggle, horizontal menu items; each item can have a dropdown (hover/focus). Mobile: full-screen overlay, same items + inline dropdowns.
- **Behavior:** Click-outside and Escape close menu/dropdown; focus on item opens dropdown; blur closes when focus leaves item; focus returns to toggle when menu closes. Scroll > 100px adds `.scrolled` (backdrop, border).
- **Weaknesses:**
  - **Bug (App.jsx):** Click-outside handler uses `e.target.closest('.nav')`. The nav uses class `card-nav`. No `.nav` in the tree, so every click (including inside the nav) closes the mobile menu.
  - **Data:** Dropdown links are hardcoded in CardNav (mailto, LinkedIn, GitHub, #experience, #projects, #home). NAV_ITEMS and CONTACT_INFO are not used for hrefs.
  - **Keyboard:** No arrow-key navigation between items or within dropdown; no explicit focus trap in dropdown (reliance on native tab order).
  - **Semantics:** Top-level items are `<a>` with hrefs; dropdown is a `<div>` with `<a>`s. No `aria-haspopup` / `aria-controls` / `id` linkage.
- **Strengths:** Visual identity in CardNav.css is clear (tokens, focus-visible, scrolled state). Structure is simple; no external deps.

### 1.2 TechStackCarousel / LogoLoop

- **What it is:** TechStackCarousel supplies a useMemo list of tech (React, Next, TS, Tailwind, .NET, ASP.NET, …) and renders LogoLoop. LogoLoop: infinite horizontal marquee via requestAnimationFrame + translate3d, duplicated array, mask fade, hover speed change, scale on hover.
- **Weaknesses:**
  - Tech order: React/Next/TS/Tailwind first; .NET/Azure/AI not prioritized.
  - Always-on RAF loop (browser may throttle in background).
  - Infinite marquee can feel noisy; no snap, no pause; “gimmicky” per brief.
  - No optional controls (prev/next) or user-controlled scroll.
- **Strengths:** GPU-friendly; LogoLoop.css has `prefers-reduced-motion` (animation: none). No deps; small surface.

### 1.3 ScrollStack / ScrollStackItem

- **What it is:** Vertical scroll container with `scroll-snap-type: y mandatory`; JS tracks active index via scroll listener (throttled/debounced) and IntersectionObserver; dot indicators call scrollToIndex; wrappers get .active / .prev / .next (opacity, scale, blur). Children mapped by index; refs on wrappers; effect deps include `children` and `activeIndex`.
- **Weaknesses:**
  - Effect re-runs when `children` or `activeIndex` change; refs and observer can be reattached; `child.type !== ScrollStackItem` is brittle under minification.
  - Non-active cards: blur + pointer-events: none; many transitions.
  - Section layout: challenges-section uses its own container (100vh, max-height 900px); multiple breakpoints with different paddings; alignment could be more consistent.
- **Strengths:** Native scroll and scroll-snap already used; no library. ScrollStack.css is comprehensive (indicators, snap, reduced-motion).

### 1.4 AnimatedHero, ContactSection, GitHubProjects

- **AnimatedHero:** PixelBlast + Shuffle (title, subtitle, description). Copy hardcoded; Shuffle respects reduced motion. Refinements in Phase E (spacing, hierarchy, CTA); no replacement.
- **ContactSection:** Uses contactInfo, formStatus, onSubmit. Form has placeholder-only labels; no `<label>`/`htmlFor`. Phase F: add proper labels and optional aria-live for status.
- **GitHubProjects:** Fetch + loading/error UI. No `role="status"` or `aria-live` for loading/error. Phase F: add accessible status region.

### 1.5 App.css and tokens.css

- **tokens.css:** Single source for colors, spacing, typography, radius, shadow, motion, layout. Used by App.css and components. Keep as-is; use for all new/updated components.
- **App.css:** Large file; imports tokens; defines .container (max-width var(--container-xl)), .section-title, hero, tech, challenges, work, education, projects, contact, footer, form. Contains legacy unused classes: .nav-glass, .nav-menu-glass, .nav-link-glass, .nav (media queries), etc. CardNav uses .card-nav only. Phase B–E: use same container/section rhythm; Phase E or F: remove dead .nav* and other unused rules where safe.

---

## 2. Comparison vs approved strategy

| Area        | Approved direction                    | Current state vs direction |
|------------|----------------------------------------|----------------------------|
| Carousel   | Embla Carousel preferred               | Custom LogoLoop (RAF marquee); no Embla; order not .NET-first. |
| Nav        | Radix UI Primitives preferred          | Custom CardNav; bug + hardcoded links; no Radix. |
| Scroll stack | Native scroll-snap first; Radix Scroll Area only if needed; Embla only if clearly better | Native scroll-snap already; JS for active index + indicators; alignment and complexity need work. |
| Animation  | Motion preferred (for polish)           | Shuffle/PixelBlast custom; no Motion. Not in Phase A scope. |
| Floating   | Floating UI only if needed             | Nav dropdown is CSS absolute; could stay as-is with Radix. |

---

## 3. Best-fit choices and rationale

### 3.1 Navigation

**Choice: Rebuild nav using Radix UI primitives (Navigation Menu or Dropdown Menu), keep visual identity.**

- **Why Radix:** Brief requires “accessible nav/dropdown primitives: Radix UI Primitives preferred”, “full keyboard usability”, “predictable focus”, “no hardcoded dropdown destination links”. Current implementation has a click-outside bug, hardcoded hrefs, and no arrow-key/focus-trap behavior. Radix gives correct keyboard, focus management, and ARIA by default.
- **Why rebuild instead of patch:** Fixing click-outside and deriving links in the current component still leaves keyboard and semantics below the bar. Radix Navigation Menu or a composition of Dropdown Menu for each top-level item gives a single, data-driven config (items + links from content.js/CONTACT_INFO) and robust a11y.
- **Data:** Extend NAV_ITEMS (or a single nav config in content.js) so each `link` has an explicit `href` (and optional `external`). CONTACT_INFO already has linkedInUrl, githubUrl, email; mailto can be built from contactInfo. App (or a small resolver) passes this config into the Radix-based nav; no href logic inside the nav component.
- **Visual:** Use Radix unstyled components; apply existing CardNav.css tokens (colors, radii, focus-visible, .scrolled). Preserve current look (fixed bar, backdrop on scroll, hamburger + overlay on mobile).
- **Risks:** New dependency (@radix-ui/react-navigation-menu or @radix-ui/react-dropdown-menu); bundle size. Mitigation: use only the primitives needed; tree-shake. If Navigation Menu is too heavy, Dropdown Menu per item is an alternative.

### 3.2 Tech carousel

**Choice: Replace LogoLoop usage in tech section with Embla Carousel.**

- **Why Embla:** Brief states “Embla Carousel is the preferred option” and “smooth and premium, not gimmicky”, “avoid logo jitter or awkward infinite-loop visuals”, “prioritize backend/.NET/AI/Azure”. Embla provides a horizontal, snap-based rail with optional prev/next and optional autoplay; we can avoid infinite marquee and make the list readable and reorderable.
- **Implementation:** One Embla instance; tech list from a single config (e.g. in content.js or a dedicated tech-stack config). Reorder so .NET, Azure, C#, AI/ML-related items appear first (or in a “primary” group), then the rest. Optional: prev/next buttons for control; autoplay only if it clearly improves UX, else user-driven scroll. Style with tokens; same icon set (react-icons) and card size/spacing for alignment.
- **What to remove:** LogoLoop as the tech-stack presentation (can remain in codebase for reuse elsewhere if desired, or delete if unused). TechStackCarousel becomes a thin wrapper around Embla + tech config.
- **Risks:** New dependency (embla-carousel-react). Mitigation: Embla is lightweight; use core only; no plugins unless needed (e.g. autoplay).

### 3.3 Scroll stack (challenge cards)

**Choice: Refactor existing ScrollStack; keep native CSS scroll-snap; do not add Radix Scroll Area or Embla for this section.**

- **Why not replace:** Brief says “native CSS scroll-snap first”, “optional Radix Scroll Area only if needed”, “optional Embla if the interaction benefits from it”. Current implementation already uses native scroll-snap; the issues are alignment, effect complexity, and visual consistency, not the scroll mechanism.
- **What to do:** (1) Simplify React: stabilize refs and active-index logic (e.g. single source of truth from IntersectionObserver; avoid `children` in effect deps by using a stable item list from CHALLENGE_ITEMS so refs are by index). (2) Keep scroll-snap and dot indicators; optional: simplify indicator logic (e.g. scroll-snap + one observer for “current” slide). (3) In Phase E: unify card and section spacing (same container width logic, padding, title rhythm) so challenge cards align with work/education/projects.
- **What not to do:** Do not add Radix Scroll Area or Embla here unless we later find a concrete need (e.g. custom scrollbar or different interaction). Prefer less JS and native behavior.

---

## 4. Exact files to change (by phase)

### Phase B — Nav and data consistency (revised)

| File | Change |
|------|--------|
| `src/App.jsx` | Fix click-outside: target real nav root (`.card-nav` or shared ref), not `.nav`. |
| `src/data/content.js` | Extend NAV_ITEMS so every link has `href` and optional `external`; use CONTACT_INFO for email, LinkedIn, GitHub. No href logic in nav component. |
| `src/components/CardNav.jsx` | **Desktop:** Radix Navigation Menu only (data-driven). **Mobile:** Custom overlay/sheet, same data. Remove all hardcoded href logic. |
| `src/components/CardNav.css` | Keep; style Radix desktop nav and custom mobile overlay (one spacing/visual system). |
| `package.json` | Add **@radix-ui/react-navigation-menu** (latest stable). Do not add Dropdown Menu unless a submenu problem requires it. |

### Phase C — Carousel

| File | Change |
|------|--------|
| `src/components/TechStackCarousel.jsx` | Replace LogoLoop with Embla Carousel; **latest stable** only (no RC). Snap-based horizontal rail; **no autoplay**; **no infinite marquee**. Optional prev/next only if they improve usability. Tech order: .NET, C#, ASP.NET Core, Azure, Python, AI/ML, SQL/PostgreSQL, Docker, Git, then rest. |
| `src/data/content.js` (or `src/data/techStack.js`) | Tech list as data with above order. |
| `src/App.css` | Embla container/slide layout; tokens. |
| `package.json` | Add `embla-carousel-react` (latest stable only). |

### Phase D — Scroll stack (revised)

| File | Change |
|------|--------|
| `src/components/ScrollStack.jsx` | Refactor to **horizontal** native CSS scroll-snap card rail. No blur on inactive; no pointer-events off; no heavy transform choreography. Equal-height cards, consistent padding. Indicators only if they improve usability and stay restrained. |
| `src/components/ScrollStack.css` | Horizontal rail layout; remove blur/pointer-events/active prev-next transforms; use shared card/section tokens. |
| `src/App.jsx` | Update challenges section to use new horizontal rail (same CHALLENGE_ITEMS data). |
| `src/App.css` | Challenges section: horizontal rail container; one container width and spacing strategy. |

### Phase E — Section/card alignment

| File | Change |
|------|--------|
| `src/App.css` | One coherent container width (e.g. .container always same max-width or section-specific overrides documented); one section padding rhythm; card padding (challenge, work, education, project) aligned; button and icon sizes consistent; hero spacing and CTA polish. |
| `src/styles/tokens.css` | Only if new tokens are needed (e.g. --card-padding); otherwise use existing. |
| Section components | WorkExperienceSection, EducationSection, ContactSection, GitHubProjects: only CSS class usage / layout; no structural rewrite. |

### Phase F — Accessibility and QA

| File | Change |
|------|--------|
| `src/components/ContactSection.jsx` | Add visible `<label>` with `htmlFor` for name, email, message; ensure form-message has `role="status"` and optionally `aria-live="polite"`. |
| `src/components/GitHubProjects.jsx` | Wrap loading and error UI in a region with `role="status"` and `aria-live="polite"` (and appropriate text). |
| `src/App.css` | Remove dead legacy (e.g. .nav-glass, .nav-menu-glass, .nav-link-glass, .nav in media queries) where no longer referenced. |
| Public/assets | Verify all referenced assets (itworx-logo.png, uwe-logo.png, aast-logo.png, PDF) exist under public/ or adjust paths in content.js / sections. |
| Build | Run build and preview; confirm base path and 404. |

---

## 5. What will deliberately not change (yet)

- **AnimatedHero / PixelBlast / Shuffle:** No replacement with Motion or other lib in this pass; only refinement in Phase E (spacing, hierarchy, CTA). No removal of PixelBlast unless it hurts clarity.
- **LiquidEther / SplashCursor:** Already gated and lazy; no change.
- **WorkExperienceSection / EducationSection / ContactSection structure:** Data-driven; only CSS and alignment in Phase E, plus ContactSection labels in Phase F.
- **GitHubProjects logic:** Fetch and error handling stay; only accessibility of loading/error in Phase F.
- **Design system:** No Tailwind, no theme swap; tokens.css and plain CSS only. No new design language.
- **Hero copy:** Can be refined in Phase E (tighten, hierarchy); not moved to content.js in Phase A/B unless needed for nav.
- **Router / state library:** Not introduced.
- **Scroll stack library:** No Radix Scroll Area or Embla for the challenge section unless a later phase finds a clear need.

---

## 6. Dependencies to add (summary)

| Phase | Package | Purpose |
|-------|---------|---------|
| B | **@radix-ui/react-navigation-menu** (latest stable only) | Desktop nav only; do not use Dropdown Menu unless a submenu problem requires it. |
| C | **embla-carousel-react** (latest stable only; no RC) | Tech carousel; no autoplay; no marquee. |

## 6a. Alignment and scope (hard requirements)

- **Alignment:** All cards in a section align at top and bottom; one section-title spacing rhythm; one button height/padding system; one icon size system; one section container width strategy; all gaps/paddings from tokens or shared rules; no ad hoc local CSS.
- **Scope:** No global theme change; minimal libraries; do not alter unrelated sections when fixing one; keep premium dark identity; keep GitHub Pages compatibility.

---

## 7. Risks and follow-up

- **Radix nav:** Styling must match current CardNav (fixed bar, scrolled state, mobile overlay). If Navigation Menu is a poor fit (e.g. structure or overflow), fallback is Dropdown Menu per item or a minimal custom nav with only data-driven links and the click-outside fix.
- **Embla:** Ensure no regression on low-end devices; use minimal options (e.g. skip autoplay if not clearly beneficial).
- **ScrollStack refactor:** Stabilizing refs and observer may require passing `items={CHALLENGE_ITEMS}` and mapping inside ScrollStack so that ref array length and identity are stable.
- **Legacy CSS removal:** Grep for .nav, .nav-glass, etc. before removal to avoid breaking any remaining reference.

---

**Next step:** Proceed to Phase B (nav + data) only after this plan is approved. No edits have been made to the repository in Phase A.
