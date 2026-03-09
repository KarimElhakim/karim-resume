# Karim Resume Website – Full Audit and Diagnostic

**Version:** 1.29.0  
**Date:** Current state post Phase 1–6  
**Purpose:** Internal reference for external auditing; component inventory, data flow, and known issues.

---

## 1. Project overview

| Item | Value |
|------|--------|
| Type | Single-page React resume/portfolio |
| Build | Vite 5.4.x |
| Deploy | GitHub Actions → GitHub Pages (`base: /karim-resume/`) |
| Entry | `index.html` → `src/main.jsx` → `App.jsx` |
| Styling | Global CSS (App.css, index.css) + design tokens (tokens.css) + component CSS files |
| Data | Single source in `src/data/content.js` |

---

## 2. Source structure

```
src/
  main.jsx              # Entry: StrictMode, App, conditional performanceTest/componentCoordinator (DEV)
  App.jsx               # Root component; state, effects, section layout
  App.css               # Global + section + form styles (~1900+ lines)
  index.css             # Reset, body, prefers-reduced-motion, code
  styles/
    tokens.css          # Design tokens (colors, spacing, typography, radius, shadow, motion, layout)
  data/
    content.js          # NAV_ITEMS, CHALLENGE_ITEMS, WORK_HISTORY, EDUCATION, CONTACT_INFO
  components/
    AnimatedHero.jsx    # Hero card with PixelBlast + Shuffle (title, subtitle, description)
    CardNav.jsx         # Fixed nav: logo (optional), toggle, menu with dropdowns
    ScrollStack.jsx     # Horizontal scroll stack with indicators; ScrollStackItem
    TechStackCarousel.jsx # Wraps LogoLoop with tech icons
    LogoLoop.jsx        # Infinite scroll of logos (RAF, translate3d)
    PixelBlast.jsx      # Canvas 2D background (hero card)
    Shuffle.jsx         # Text shuffle animation (IntersectionObserver, respects reduced-motion)
    LiquidEther.jsx     # Full-page canvas 2D fluid (lazy; prefers-reduced-motion gated in App)
    SplashCursor.jsx    # Full-page WebGL cursor fluid (lazy; ErrorBoundary in App)
    GitHubProjects.jsx  # Fetches GitHub API, project cards
    WorkExperienceSection.jsx # Renders work history from data
    EducationSection.jsx # Renders education from data
    ContactSection.jsx  # Contact copy + form (Formspree)
  utils/
    componentCoordinator.js # Registers LiquidEther; throttling in DEV only
    performanceMonitor.js   # FPS/memory tracking (used by LiquidEther)
    performanceTest.js      # Loaded only in DEV
  assets/
    react.svg
```

**Scripts:** `scripts/copy-404.cjs` – copies `dist/index.html` → `dist/404.html` after build.  
**Public (referenced at build):** `public/vite.svg`, `public/uwe-logo.svg`.  
**Referenced in content but not under `public/` in this snapshot:** `itworx-logo.png`, `uwe-logo.png`, `aast-logo.png`, `Karim Elhakim Resume (EG).pdf` – ensure these exist in `public/` or adjust paths.

---

## 3. Component diagnostic

### 3.1 App.jsx

- **Role:** Root layout, global state, effects gate for heavy visuals, form submit.
- **State:** `isScrolled`, `isMobileMenuOpen`, `formStatus`, `showEffects`.
- **Effects:**
  - `showEffects`: set to `true` after first `mousemove`/`touchstart` or 2s timeout; never set if `prefers-reduced-motion`.
  - Scroll: RAF-throttled; updates `isScrolled` (threshold 50px); closes `isMobileMenuOpen` on scroll.
  - Click outside: closes `isMobileMenuOpen` when click is **not** inside `.nav`.
- **Issue:** Click-outside uses selector `.nav`. The actual nav uses class `card-nav`. So **no** element has class `nav`, and every click (including inside the nav) satisfies `!e.target.closest('.nav')`, so the mobile menu closes on any click. **Fix:** Use `.card-nav` (or the same ref/selector as CardNav) so that clicks inside the nav do not close the menu.
- **Data:** Imports `NAV_ITEMS`, `CHALLENGE_ITEMS`, `WORK_HISTORY`, `EDUCATION`, `CONTACT_INFO` from `content.js`. Passes to CardNav, ScrollStack (mapped), WorkExperienceSection, EducationSection, ContactSection. Builds `challengeIcons` array (inline SVGs) in App.
- **Lazy:** `SplashCursor` and `LiquidEther` loaded via `React.lazy`; rendered only when `showEffects` is true, inside `Suspense` and (for SplashCursor) `ErrorBoundary`.

### 3.2 CardNav.jsx

- **Role:** Fixed top nav: optional logo, hamburger toggle, menu items with optional dropdowns.
- **Props:** `logo`, `logoAlt`, `items`, `baseColor`, `menuColor`, `buttonBgColor`, `buttonTextColor`, `ease` (unused).
- **State:** `isOpen` (mobile menu), `activeIndex` (dropdown for item index), `isScrolled`.
- **Behavior:** Click outside and Escape close menu/dropdown; focus on item opens dropdown; blur with `relatedTarget` outside item closes dropdown; focus return to toggle when menu closes. Dropdown links use **hardcoded** hrefs (mailto, LinkedIn, GitHub, #experience, #projects, #home) – not derived from `content.js` or `CONTACT_INFO`.
- **Accessibility:** `aria-label` on toggle, `aria-expanded`, `:focus-visible` styles in CardNav.css.
- **Note:** App does not pass `logo`; nav renders without logo.

### 3.3 AnimatedHero.jsx

- **Role:** Hero block: card with PixelBlast background and Shuffle for title, subtitle, description.
- **No props.** Content is hardcoded: "Hi, I'm Karim Elhakim", ".NET & Backend Engineer | AI Specialist", and the long description line. Shuffle components use `respectReducedMotion={true}`.

### 3.4 PixelBlast.jsx

- **Role:** Canvas 2D animated background inside hero card (ripples, liquid effect).
- **Props:** variant, pixelSize, color, patternScale, patternDensity, enableRipples, liquid*, speed, edgeFade, transparent, etc. No `prefers-reduced-motion` check inside component; App does not render hero conditionally on motion preference.
- **Dependencies:** PixelBlast.css.

### 3.5 Shuffle.jsx

- **Role:** Text shuffle animation on view/hover.
- **Props:** text, shuffleDirection, duration, animationMode, stagger, threshold, triggerOnce, triggerOnHover, **respectReducedMotion**.
- **Behavior:** If `respectReducedMotion` and `prefers-reduced-motion` match, animation is skipped. Uses IntersectionObserver and hover.

### 3.6 TechStackCarousel.jsx

- **Role:** Wraps LogoLoop with a fixed list of tech icons (react-icons: Si*, Fa*).
- **Data:** `techLogos` in useMemo (React, Next, TypeScript, Tailwind, .NET, ASP.NET, PostgreSQL, MongoDB, Git, Docker, Vite, JS, Python, Node, Express, HTML5, CSS3, SASS, React Router, React Query, Redux, Webpack, Babel, ESLint, Prettier, Jest). Order is configurable here; audit suggested .NET/Azure first for positioning.
- **Dependencies:** LogoLoop.jsx, LogoLoop.css.

### 3.7 LogoLoop.jsx

- **Role:** Infinite horizontal (or vertical) scroll of logos; RAF-driven, translate3d.
- **Props:** logos, speed, direction, logoHeight, gap, hoverSpeed, scaleOnHover, fadeOut, fadeOutColor, ariaLabel.
- **Behavior:** Throttles to 30fps on mobile (width < 768), 60fps otherwise. No explicit `prefers-reduced-motion`; global `index.css` forces short duration for animations when reduced-motion is set.

### 3.8 ScrollStack.jsx / ScrollStackItem

- **Role:** Horizontal scroll container with dot indicators; tracks “active” item by scroll position.
- **State:** `activeIndex`. Uses refs for items, scroll listener (throttled/debounced), and IntersectionObserver. Effect deps include `children` and `activeIndex` – children are from App (CHALLENGE_ITEMS.map), so stable if data is stable; refs are populated by index.
- **Risk:** `child.type !== ScrollStackItem` checks can be brittle if minification or composition changes. Items are keyed by array index.
- **Accessibility:** Indicator buttons have `aria-label` and `title`.

### 3.9 LiquidEther.jsx

- **Role:** Full-page canvas 2D fluid background (fixed, behind content). Only mounted when `showEffects` is true (App gates with reduced-motion and interaction/timeout).
- **Props:** colors, mouseForce, cursorSize, isViscous, iterations*, resolution, autoDemo, autoSpeed, etc.
- **Dependencies:** LiquidEther.css, performanceMonitor (ComponentPerformanceTracker), componentCoordinator (register/unregister, shouldUpdate throttling).
- **Behavior:** Registers with componentCoordinator; uses RAF loop; respects coordinator’s shouldUpdate for frame skipping when throttling is active.

### 3.10 SplashCursor.jsx

- **Role:** Full-page WebGL cursor-reactive fluid. Large file (~1100+ lines). Only mounted when `showEffects` is true; wrapped in ErrorBoundary in App.
- **Props:** Many WebGL/simulation params (SIM_RESOLUTION, DYE_RESOLUTION, etc.). No props from App.
- **Behavior:** WebGL2/WebGL fallback, pointer events, RAF loop. No direct reduced-motion check inside; App does not mount it when user prefers reduced motion.

### 3.11 GitHubProjects.jsx

- **Role:** Fetches `https://api.github.com/users/KarimElhakim/repos?sort=updated&per_page=6`, then languages per repo. Renders grid of cards (name, description, languages, stargazers).
- **State:** projects, loading, error. Handles 403 (rate limit) and network errors without noisy logs.
- **Accessibility:** Links are external with `rel="noopener noreferrer"`. No loading/error SR text; consider `aria-live` for status.

### 3.12 WorkExperienceSection.jsx

- **Role:** Renders `workHistory` from data (title, company, period, description, achievements, logoFile). Uses `baseUrl` for logo src; hides image on error.
- **Props:** workHistory, baseUrl. Pure presentational.

### 3.13 EducationSection.jsx

- **Role:** Renders `education` from data (degree, institution, description, linkUrl, linkText, logoFile, logoFallback). Uses baseUrl; on image error, falls back to logoFallback or hides.
- **Props:** education, baseUrl. Pure presentational.

### 3.14 ContactSection.jsx

- **Role:** Contact copy from `contactInfo` and form (name, email, message). Submit calls `onSubmit` from App (Formspree). Displays `formStatus.message` (success/error). One inline style (Gmail icon color).
- **Props:** contactInfo, formStatus, onSubmit. Form has required fields and disabled state during loading.
- **Accessibility:** Labels could be explicit (e.g. `htmlFor`/id) for inputs; focus styles are in App.css.

---

## 4. Data flow

- **content.js** exports: NAV_ITEMS, CHALLENGE_ITEMS, WORK_HISTORY, EDUCATION, CONTACT_INFO.
- **App** is the only consumer of all five. CardNav gets NAV_ITEMS but builds dropdown hrefs internally (hardcoded). ContactSection gets CONTACT_INFO and formStatus/onSubmit from App. Work/education sections get WORK_HISTORY, EDUCATION, and baseUrl.
- **Hero text** is not in content.js; it lives in AnimatedHero (Shuffle props).
- **Tech stack** list lives in TechStackCarousel (useMemo), not in content.js.
- **Form:** Formspree endpoint from `import.meta.env.VITE_FORMSPREE_ENDPOINT` or fallback URL. Success message is hardcoded in App; error message is CONTACT_INFO.formErrorMessage.

---

## 5. Styling

- **index.css:** Reset, body font and smoothing, smooth scroll, `prefers-reduced-motion` override (animations/transitions to 0.01ms, scroll-behavior auto).
- **tokens.css:** Single source for colors, shadows, motion, spacing, radius, typography, layout. App.css imports it (path: `./styles/tokens.css`).
- **App.css:** Imports tokens; defines section layout, hero, tech stack, challenges (ScrollStack), work, education, projects, contact, footer, form, buttons, and many media queries. Contains legacy classes (e.g. `.nav`, `.nav-menu`) that are not used by CardNav (which uses `.card-nav`).
- **Component CSS:** CardNav.css, ScrollStack.css, LogoLoop.css, LiquidEther.css, PixelBlast.css, Shuffle.css. Each imported by its component.
- **Focus:** `:focus-visible` used for card-nav toggle/button/link, form inputs/textarea, download button.

---

## 6. Build and deploy

- **Vite:** base `/${REPO_NAME}/` in production. manualChunks: react+react-dom → react-vendor, react-icons → icons-vendor, rest node_modules → vendor. Lazy chunks: SplashCursor, LiquidEther.
- **Build command:** `vite build && node scripts/copy-404.cjs`. Produces dist/index.html and dist/404.html (same content) so GitHub Pages SPA fallback works.
- **Favicon:** index.html uses `href="vite.svg"` (relative); correct for default Vite dev; in production, base is `/karim-resume/`, so favicon resolves to `/karim-resume/vite.svg` if the file is at public/vite.svg.
- **Workflow:** .github/workflows/deploy.yml – Node 20, npm ci, NODE_ENV=production, upload `./dist`, deploy-pages. Comment at top states deploy is via Actions; local `npm run deploy` is optional.

---

## 7. Runtime and performance

- **main.jsx:** In DEV only: dynamic import of performanceTest, and `window.componentCoordinator = componentCoordinator`. Production bundle does not load performanceTest; componentCoordinator is still imported (used by LiquidEther when that chunk loads).
- **componentCoordinator:** setInterval(monitorPerformance + optimizeForPerformance, 1000) runs only in DEV. LiquidEther registers and uses shouldUpdate for throttling.
- **performanceMonitor.js:** Used by LiquidEther (ComponentPerformanceTracker). performanceMonitor’s own setInterval/RAF usage is unchanged; not loaded in main.
- **Heavy effects:** SplashCursor and LiquidEther are lazy and only rendered when showEffects is true; showEffects is false when prefers-reduced-motion is set.

---

## 8. Known issues and refinements

| Item | Severity | Description |
|------|----------|-------------|
| Mobile menu click-outside | Bug | App.jsx uses `e.target.closest('.nav')` but nav has class `card-nav`. So every click (including inside nav) closes the menu. Use `.card-nav` (or equivalent) so only outside clicks close. |
| CardNav dropdown hrefs | Refactor | Dropdown links are hardcoded in CardNav (mailto, LinkedIn, GitHub, #experience, #projects, #home). Consider deriving from NAV_ITEMS + CONTACT_INFO or a single link map in content.js. |
| Hero copy in data | Optional | Hero strings are in AnimatedHero.jsx; moving them to content.js would centralize copy. |
| Tech stack order | Optional | Audit suggested .NET/Azure first; TechStackCarousel order can be adjusted in useMemo. |
| Public assets | Check | content.js and sections reference itworx-logo.png, uwe-logo.png, aast-logo.png, PDF. Only vite.svg and uwe-logo.svg found under public/ in this snapshot. Ensure all referenced assets exist in public/ or adjust paths. |
| Legacy CSS | Cleanup | App.css contains .nav, .nav-menu, .nav-glass, etc.; CardNav uses .card-nav. Dead rules could be removed to avoid confusion. |
| Form labels | A11y | Contact form inputs use placeholders; adding visible labels and htmlFor/id would improve accessibility. |
| GitHubProjects status | A11y | Loading/error states could use aria-live or role="status" for screen readers. |
| ScrollStack children deps | Risk | ScrollStack effect depends on `children`; if children identity changes every render, observer and refs can re-run. App passes stable mapped list; keep keys and data stable. |

---

## 9. File and line counts (approximate)

| File | Purpose |
|------|---------|
| App.jsx | ~270 lines |
| App.css | ~1900+ lines |
| content.js | ~148 lines |
| ScrollStack.jsx | ~212 lines |
| CardNav.jsx | ~163 lines |
| SplashCursor.jsx | ~1128 lines |
| LiquidEther.jsx | ~318 lines |
| GitHubProjects.jsx | ~129 lines |
| TechStackCarousel.jsx | ~58 lines |
| LogoLoop.jsx | ~145 lines |
| AnimatedHero.jsx | ~82 lines |
| PixelBlast.jsx | ~172 lines |
| Shuffle.jsx | ~130 lines |
| WorkExperienceSection.jsx | ~36 lines |
| EducationSection.jsx | ~40 lines |
| ContactSection.jsx | ~61 lines |
| tokens.css | ~94 lines |
| index.css | ~44 lines |

---

## 10. Dependency summary

- **Production:** react, react-dom, react-icons.
- **Dev:** vite, @vitejs/plugin-react, eslint + plugins, @types/react, @types/react-dom, globals.
- **No Tailwind;** no router; no state library. Form submission via fetch to Formspree.

---

*End of audit diagnostic. Use this for external review and to decide refinements.*
