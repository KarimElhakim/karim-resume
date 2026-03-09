# Karim Resume Website – Full Repository Audit

**Repository:** KarimElhakim/karim-resume  
**Local path:** karim-resume-website  
**Audit scope:** Architecture, dependencies, design system, performance, accessibility, content, keep/refactor/remove, redesign direction, execution plan, summary.  
**Constraint:** No file modifications; findings only.

---

## 1. Current architecture

### Entry flow
- **index.html** loads `/src/main.jsx` (module script). No preload/prefetch.
- **main.jsx** imports `index.css`, `App.jsx`, `./utils/performanceTest` (side-effect), and `componentCoordinator` (exposed on `window` in browser). Renders `<StrictMode><App /></StrictMode>` via `createRoot(document.getElementById('root'))`.
- **performanceTest.js** in DEV auto-runs tests on `load` after 3s and starts continuous monitoring every 30s. **performanceMonitor.js** in DEV starts a RAF loop and logs metrics every 10s.

### Rendering strategy
- Single React tree; no router. All sections are in one scrollable page.
- **App.jsx** is a single large component (~560 lines) with local state for scroll, mobile menu, form status, and expanded accordion category. Scroll handler uses RAF + 5px threshold to limit `setIsScrolled` re-renders.
- **LiquidEther** (canvas 2D, z-index 0) and **SplashCursor** (WebGL, z-index 50) are fixed full-page layers; content sits above at z-index 2. **CardNav** is fixed at z-index 1000.

### Main component tree
```
App
  LiquidEther (fixed canvas background)
  ErrorBoundary
    SplashCursor (fixed WebGL canvas)
  CardNav (fixed nav)
  section#home.hero
    AnimatedHero
      PixelBlast (canvas in hero card)
      Shuffle x3 (title, subtitle, description)
    hero-download (PDF link)
  section.tech-stack-section
    TechStackCarousel
      LogoLoop (tech logos)
  section#experience.challenges-section
    ScrollStack
      ScrollStackItem x4 (Backend, Enterprise, Cloud, AI)
    div.challenges-accordion (display:none – dead UI)
  section.work-experience-section (work items inline in App)
  section#resume.education-section (education items inline in App)
  section#projects.projects-section
    GitHubProjects (fetch + grid)
  section#contact.contact-section (form + contact copy inline)
  footer
```

### Styling approach
- **Global:** `index.css` – reset, `Segoe UI` font stack, smooth scroll, `prefers-reduced-motion` override (animations/transitions forced to 0.01ms).
- **App-level:** `App.css` – ~1,240 lines; CSS variables in `:root` (e.g. `--bg-primary`, `--accent`, `--transition`), section and component styles, many media queries (968px, 768px, 480px, 360px). No CSS-in-JS; no CSS modules. Component-specific files: `ScrollStack.css`, `CardNav.css`, `LogoLoop.css`, `LiquidEther.css`, `PixelBlast.css`, `Shuffle.css`, `StarBorder.css`.

### Asset usage
- **public/:** `404.html`, `Karim Elhakim Resume (EG).pdf`, `aast-logo.png`, `itworx-logo.png`, `uwe-logo.png`, `uwe-logo.svg`, `vite.svg`. All referenced with `import.meta.env.BASE_URL` (e.g. PDF, logos) except **index.html** favicon (`/vite.svg` – will 404 on GitHub Pages when base is `/karim-resume/`).
- **Icons:** react-icons (Fa*, Si*) only; no SVG sprite or static icon assets.
- **No custom fonts**; system/Stack and monospace for code/shuffle.

### Deployment model
- **vite.config.js:** `base: process.env.NODE_ENV === 'production' ? '/karim-resume/' : '/'`. Build output to `dist/`.
- **Deploy:** (1) GitHub Actions: `.github/workflows/deploy.yml` – checkout, Node 20, `npm ci`, `npm run build` with `NODE_ENV=production`, upload `./dist` as Pages artifact, deploy-pages. (2) Local: `npm run deploy` runs `vite build` then `gh-pages -d dist`. (3) **deploy-to-github.bat** and **deploy-to-github.sh** only add remote and push; they do not build or publish Pages (misleading name).
- **SPA fallback:** `public/404.html` exists for GitHub Pages 404 handling but contains **hardcoded asset paths** (`/karim-resume/assets/index-BdEFm-NN.js`, `index-THEo9_NI.css`). Any new build changes hashes; 404 page will load broken assets and break SPA fallback.

### Build strategy
- **Rolldown-Vite** (`rolldown-vite@7.1.14`) via override. **manualChunks:** react+react-dom → `react-vendor`, react-icons → `icons-vendor`, rest of node_modules → `vendor`. Target `esnext`, `cssCodeSplit: true`, `sourcemap: false`, `chunkSizeWarningLimit: 1000`, `assetsInlineLimit: 4096`. Asset filenames by type (images/fonts under `assets/images`, `assets/fonts`).

### Content: hardcoded vs reusable
- **Fully hardcoded in App.jsx:** nav items (labels, colors, links), “How I Solve” ScrollStackItem content (titles + bullet lists), work experience (3 jobs), education (2 entries), contact copy (location, email, phone, social URLs), form success/error messages, and the entire hidden accordion data (duplicate of ScrollStack content).
- **Reusable / data-driven:** Tech stack (TechStackCarousel → LogoLoop from `techLogos` array in component). Projects (GitHubProjects from GitHub API). CardNav receives `navItems` from App.
- **ExperienceCarousel.jsx** and **StarBorder.jsx** are not imported anywhere; dead code.

---

## 2. Dependency audit

| Dependency / category | Use | Fit | Keep / Replace / Remove | Migration risk |
|-----------------------|-----|-----|-------------------------|----------------|
| **react** ^19.1.1, **react-dom** | Core UI | Good | Keep | Low |
| **react-icons** ^5.5.0 | Fa*, Si* for nav, hero, contact, tech carousel | Good for variety; large tree-shake surface | Keep; consider subset or lazy load for below-fold | Low |
| **rolldown-vite** 7.1.14 (as vite) | Build + dev server | Unusual; Rolldown is experimental. Docs and plugin ecosystem target standard Vite | Refactor: move to standard Vite 5/6 for predictability and GH Pages compatibility | Medium (build config + overrides) |
| **@vitejs/plugin-react** | JSX + Fast Refresh | Standard | Keep | Low |
| **@types/react**, **@types/react-dom** | Typing (project is JSX, not TS) | Optional but harmless | Keep | Low |
| **ESLint** 9 + flat config, **@eslint/js**, **react-hooks**, **react-refresh**, **globals** | Lint | Good | Keep | Low |
| **gh-pages** (deploy script) | Publish dist to `gh-pages` branch | Used by `npm run deploy`; workflow uses Actions + upload-pages-artifact instead | Keep if you want local deploy; otherwise remove from scripts | Low |

**Icon strategy:** react-icons only; no sprite. Many Si* icons in TechStackCarousel (one per tech). Good fit; risk is bundle size if more icons added. **Recommendation:** Keep; ensure tree-shaking (named imports only, which you use).

**Animation libraries:** None. Animations are CSS (keyframes, transitions), canvas (LiquidEther, PixelBlast), WebGL (SplashCursor), and JS (Shuffle RAF, LogoLoop RAF). **Recommendation:** Keep no-animation-library approach; reduces bundle and conflict risk.

**Utility/debug/performance:**  
- **performanceTest.js:** Patches `requestAnimationFrame`, runs 6 tests (RAF count, memory, WebGL count, re-renders, long tasks, FPS). DEV-only auto-run + 30s interval. **Recommendation:** Keep for DEV; ensure it never ships to production (already guarded by `import.meta.env.DEV`).  
- **performanceMonitor.js:** RAF loop, FPS/frameTime/memory, `ComponentPerformanceTracker`. DEV-only start + 10s log. **Recommendation:** Keep in DEV; remove or gate any production path.  
- **componentCoordinator.js:** Registers components, throttles by priority (SplashCursor never throttled). Used by LiquidEther. **Recommendation:** Refactor: either integrate with a real performance budget or remove and rely on lazy loading / disabling effects; current `setInterval(..., 1000)` and `optimizeForPerformance` are coarse.

**CSS architecture:** Single global App.css + component-scoped CSS files. No design tokens file; variables live in App.css `:root`. **Recommendation:** Refactor: extract tokens (colors, spacing, type scale) to a dedicated file or layer; keep single-bundle approach unless you add route-based splitting.

**Vite/Rolldown:** Override forces Rolldown. Risk: plugin or build behavior differences, and future Vite 7/Rolldown changes. **Recommendation:** Replace with standard Vite 5.x for stability and GH Pages certainty; migration risk medium (test build and deploy).

---

## 3. Design-system audit

**Consistent visual system:** Partial. `:root` in App.css defines a dark theme (e.g. `--bg-primary`, `--accent: #00d4ff`, `--transition`). Many components and sections respect these, but there is duplication and drift.

**Repeated spacing patterns:** Section padding repeated per section (e.g. `6rem 2rem`, `4rem 1.5rem` in breakpoints). Container `max-width: 1400px` or `1200px` or `1000px` by section. No shared spacing scale (e.g. 4/8/16/24/32/48/64).

**Typography:** Section titles use `clamp(2rem, 4vw, 3rem)` and similar; hero title/subtitle/description each have their own clamp. Card titles ~1.75rem; body ~1rem–1.1rem. No type scale (e.g. --text-xs/sm/base/lg/xl/2xl). Font stacks: App.css body uses one stack; index.css uses Segoe UI (duplication).

**Buttons/cards:** Buttons (download, submit, social) share accent background and hover lift; styles duplicated (.download-button, .submit-button, .social-link). Cards: .project-card, .work-item, .education-item, .scroll-stack-item, .exp-card share glass/dark panel + border + hover border-accent pattern but with different class names and slight value differences.

**Layout patterns:** Section = outer padding + .container + .section-title + content. Repeated many times. No shared section wrapper or layout component.

**Color inconsistency:** `--accent` and `--sec` both used (--sec in exp-card-icon, ScrollStack). Hardcoded hex in nav (e.g. `#0D0716`, `#170D27`), CardNav inline styles, Gmail `#EA4335`. LiquidEther and SplashCursor use their own color props/constants, not design tokens.

**Visual duplication:** (1) Challenges content duplicated: ScrollStack items and hidden .challenges-accordion with same four categories. (2) ExperienceCarousel duplicates the same four categories again (unused). (3) Multiple “card” styles that could be one primitive (e.g. .card, .card--glass).

**Opportunities:** (1) Single tokens file: colors, spacing scale, type scale, radii, shadows. (2) Shared components: Section, Container, Card, Button. (3) Replace ad-hoc values (e.g. 0.3s cubic-bezier) with token (e.g. --transition). (4) One source of truth for “challenge” categories; render ScrollStack from data.

---

## 4. Performance audit

| Issue | Source | Why it matters | Severity | Proposed fix |
|-------|--------|----------------|----------|--------------|
| SplashCursor always on, full-doc canvas | SplashCursor.jsx | WebGL sim runs every frame at full document size; 8 pressure iterations, multiple FBOs. Heavy on low-end GPUs and mobile. | High | Lazy-load SplashCursor (e.g. dynamic import when hero in view or after first interaction); or disable on mobile/touch; or reduce resolution/iterations further. |
| LiquidEther always on, full-doc canvas | LiquidEther.jsx | 60 (or 25–40) particles, ResizeObserver on body/html, scroll listener, RAF every frame. Runs with SplashCursor. | High | Lazy-load or feature-detect; disable on small viewport or when `prefers-reduced-motion`; avoid ResizeObserver on document if possible. |
| performanceMonitor RAF in DEV | performanceMonitor.js | Extra RAF loop in development. | Low | Already DEV-only; keep. |
| performanceTest patches RAF | performanceTest.js | Temporarily replaces global requestAnimationFrame; can affect timing. | Low | Keep DEV-only; ensure no production import. |
| ScrollStack scroll + IntersectionObserver + setState | ScrollStack.jsx | handleScroll and observer both can call setActiveIndex; children in deps may cause effect re-run and observer reattach. | Medium | Stabilize children (e.g. keyed data array); dedupe activeIndex updates; consider single source (e.g. only IntersectionObserver). |
| App scroll listener | App.jsx | RAF-throttled; 5px threshold. Good. Re-renders App on scroll state change. | Low | Consider moving isScrolled to a context or ref + non-state UI (e.g. class on body) to avoid full App re-renders. |
| GitHubProjects N+1 fetches | GitHubProjects.jsx | Fetches repos then language for each repo (up to 6). Rate limit and latency risk. | Medium | Batch or accept fewer languages; or single endpoint if available; add loading/error state (already present). |
| No lazy loading of below-fold sections | App.jsx | Hero, LiquidEther, SplashCursor, CardNav, TechStack, ScrollStack, etc. all in initial bundle. | Medium | React.lazy + Suspense for ScrollStack, GitHubProjects, or heavy components; keep hero and nav eager. |
| Large App.css | App.css | Single ~33KB (source) CSS file; many selectors and media queries. | Low | After tokens extraction, split by route/section if you add routes; or keep and minify. |
| 404.html hardcoded assets | public/404.html | Script and link point to specific hashed filenames; next build breaks 404 page. | High | Generate 404.html at build time from template with actual asset hashes, or use a server/redirect that serves index.html for 404 (Pages supports custom 404; ensure it serves SPA index). |
| Favicon path | index.html | `href="/vite.svg"`; on GH Pages base is /karim-resume/, so favicon 404s. | Medium | Use `import.meta.env.BASE_URL` in build or put favicon in public and reference with base (e.g. in index.html template). |
| LogoLoop RAF + style write | LogoLoop.jsx | Every frame updates containerRef.style.transform. | Low | Already throttled (e.g. 30fps mobile); acceptable. |
| PixelBlast canvas in hero | PixelBlast.jsx | Many pixels (cols*rows), clearRect + per-pixel draw every frame. | Medium | Reduce pixel density on small screens or when reduced-motion; or simplify to CSS-only hero background. |
| componentCoordinator setInterval | componentCoordinator.js | Every 1s runs monitorPerformance and optimizeForPerformance. | Low | Remove or increase interval; or replace with visibility/performance-budget–driven logic. |

**Bundle splitting:** manualChunks already split react and icons. Further: lazy-load SplashCursor, LiquidEther, GitHubProjects, and optionally ScrollStack to reduce initial JS and defer heavy effects.

**Assets:** PDF and PNG logos in public are fine. Ensure images are not duplicated; consider WebP with fallback for logos if you want to optimize.

---

## 5. Accessibility and UX audit

**Semantic structure:** Sections use `<section>` with ids (home, experience, resume, projects, contact). Headings: hero has h1 (AnimatedHero), h2 (section titles), h3/h4 in work/education and project cards. **Issue:** “How I Solve Your Challenges” is h2; cards inside use h3 (good). Multiple h2s on page (expected). **Issue:** CardNav dropdown links use generic `<a>`; nav structure is present but “Skills” and “About” both go to #home with no subsection.

**Heading hierarchy:** Generally correct (h1 → h2 → h3/h4). **Issue:** Projects grid cards use `<h3>` for project name; acceptable. **Issue:** Contact “Let's talk” is h2; “Contact” inside is h3 – OK.

**Contrast:** Dark background (#0a0a0a), white/light gray text, accent #00d4ff. Likely passes WCAG AA for normal text. **Risk:** `.hero-description-main`, `.tech-name`, `.project-description` and similar secondary text (e.g. #b0b0b0) on #0a0a0a – verify contrast. **Risk:** Form placeholder color `--text-muted` (#666) on dark – may fail; check.

**Reduced motion:** index.css has `@media (prefers-reduced-motion: reduce)` forcing 0.01ms duration and iteration 1. ScrollStack.css and LogoLoop.css also reduce motion. **Gap:** SplashCursor and LiquidEther do not check reduced-motion; they keep animating. **Recommendation:** Disable or drastically simplify SplashCursor and LiquidEther when `prefers-reduced-motion: reduce`.

**Keyboard navigation:** CardNav: toggle is a button (focusable); dropdowns open on mouse enter. **Issue:** Dropdowns are not keyboard-operable (no focus trap, no arrow keys). **Issue:** ScrollStack indicators are buttons (good); LogoLoop items are links (good). **Issue:** Form inputs and submit are focusable; ensure visible focus ring (App.css has :focus styles for form – verify visibility).

**Focus handling:** No explicit focus trap in modals; mobile menu is full-screen. When menu opens, focus should move to menu and trap until closed; not verified in code. **Risk:** After closing menu, focus should return to toggle.

**Nav usability:** CardNav “Home” has dropdown (About, Skills); “Experience” (Work History, Projects); “Contact” (Email, LinkedIn, GitHub). Some hrefs are anchors (#home, #experience, #projects, #contact), others external. **Issue:** “Skills” and “About” both #home – no in-page differentiation. **Issue:** Mobile: menu is full-screen overlay; toggle has aria-label="Toggle menu" (good). Dropdowns in mobile become static blocks (CardNav.css) – usable.

**Mobile responsiveness:** Breakpoints at 968, 768, 480, 360. Sections stack; contact becomes single column; nav becomes hamburger; ScrollStack indicators move above scroll. **Risk:** SplashCursor and LiquidEther still run on mobile – performance and battery. **Risk:** Touch: no custom cursor, but `cursor: none` is set globally (App.css body) – on touch devices this is irrelevant; ensure click targets are large enough.

**Readability for recruiters:** Hero line “Software Engineer | Backend Developer | AI Specialist | B.Sc. Mechatronics Engineering | M.Sc. Artificial Intelligence” is long and may wrap awkwardly. Work and education copy is clear. Projects load async – loading/error states are present. **Issue:** .NET and AI are in keywords and hero; “How I Solve” and work items reinforce .NET/Azure; AI is one ScrollStack card and education – could be more prominent if targeting AI roles.

---

## 6. Content and positioning audit

**“.NET engineer”:** Shown in hero subtitle (“Backend Developer”), tech stack (.NET Core, ASP.NET), “How I Solve” (Backend Development, Enterprise, Cloud), work (ITWORX .NET and SQL Server). Strong.

**“AI engineer”:** Shown in hero (“AI Specialist”), meta keywords, one ScrollStack card (AI & Machine Learning), education (M.Sc. AI, ML/Data Engineering). Weaker than .NET: fewer bullets and no dedicated “AI projects” section. Value proposition is “Software Engineer & AI Specialist” but content skews backend/.NET.

**First-screen value proposition:** Hero has name, title, one-line description, and PDF download. Above the fold is LiquidEther + SplashCursor + hero card + download. Message is clear; “AI” is one word in a long tagline.

**Recruiter-friendly structure:** Sections are ordered: Hero → Tech Stack → How I Solve → Work → Education → Projects → Contact. Logical. Work and education have clear titles, dates, and bullets. **Gap:** Projects are GitHub-only; no “highlighted” or “featured” projects with custom copy for .NET/AI. **Gap:** Tech stack is a long carousel; .NET/Azure could be emphasized (e.g. first or grouped).

**Visually impressive but strategically weak:** SplashCursor and LiquidEther are eye-catching but do not communicate skills. Hero PixelBlast + Shuffle are distinctive but take attention from the one-line pitch. Tech stack carousel is long and generic (many front-end tools); for a .NET/AI profile, backend and ML could lead.

**Content hierarchy/framing:** Section titles are uniform (all h2, same style). “How I Solve Your Development Challenges” is strong; work section is “My work” (weaker). Education is “Education”; Projects is “Projects”. **Recommendation:** Lead with “.NET & AI” in hero or first line; add a short “Focus” or “What I do” that names .NET, Azure, and AI/ML explicitly; consider reordering or grouping tech (Backend / Cloud / AI / Front-end).

---

## 7. Keep / Refactor / Remove

**Keep**
- **Vite + React + ESM** – Core stack is sound; keep.
- **Single-page scroll structure** – Fits resume/portfolio; keep.
- **ErrorBoundary around SplashCursor** – Prevents one failure from taking down the app; keep.
- **Scroll throttling (RAF + 5px) in App** – Good practice; keep.
- **BASE_URL for assets** – Correct for GH Pages; keep.
- **GitHub Actions deploy workflow** – Prefer over manual 404-prone 404.html; keep and fix 404 asset paths.
- **prefers-reduced-motion in CSS** – Keep and extend to canvas/WebGL.
- **CardNav, ScrollStack, TechStackCarousel, GitHubProjects, AnimatedHero (concept)** – Keep; refactor implementation and styling as needed.
- **Form (Formspree)** – Keep; consider env var for endpoint (already present).
- **DEV-only performanceTest and performanceMonitor** – Keep; ensure not in production bundle.

**Refactor**
- **App.jsx** – Split into smaller components or sections; extract nav config, challenge categories, work and education data to constants or JSON; remove duplicate accordion block.
- **App.css** – Extract design tokens (colors, spacing, type, motion); reduce duplication; consider one .card/.section primitive.
- **vite.config.js** – Replace Rolldown with standard Vite; keep manualChunks and base.
- **index.html** – Fix favicon path for production base (e.g. base-relative or build-injected).
- **404.html** – Generate at build time with correct asset hashes, or configure Pages to serve index.html for 404.
- **LiquidEther / SplashCursor** – Lazy-load or gate by reduced-motion/viewport; keep but make optional.
- **componentCoordinator** – Simplify or remove; replace with lazy loading and reduced-motion checks.
- **ScrollStack** – Single data source for items; stabilize children for effect deps; optional lazy load.
- **TechStackCarousel** – Consider ordering or grouping (e.g. .NET/Azure first) for positioning.
- **CardNav** – Keyboard-accessible dropdowns (focus trap, arrow keys); optional focus return on close.

**Remove**
- **challenges-accordion** block in App.jsx (display:none and duplicate content).
- **ExperienceCarousel.jsx** – Not used; duplicate of ScrollStack content.
- **StarBorder.jsx** – Not used; remove or use.
- **deploy-to-github.bat / deploy-to-github.sh** – Misleading (they only push; they do not build or deploy Pages). Remove or rename to e.g. “push-and-setup” and document that Pages deploy is via Actions.

---

## 8. Recommended redesign direction

**Single recommended direction:** Premium, calm, .NET + AI–first resume with a clear design system and optional, non-blocking visual effects.

**Theme:** Dark theme retained; refine to a consistent token set (one accent family, defined neutrals, clear hierarchy). Reduce “busy” background (LiquidEther/SplashCursor) to optional or hero-only so content and typography lead.

**Component strategy:** Keep section order; introduce small primitives (Section, Container, Card, Button) and feed them from data (work, education, challenges, nav). One source of truth per content type. Remove dead components (ExperienceCarousel, StarBorder or use them).

**Styling strategy:** Extract tokens (colors, spacing, type scale, radii, shadows) to a dedicated file; use them in App.css and component CSS. Single card style with modifiers; single section layout pattern. No new framework; keep CSS files.

**Animation strategy:** Keep Shuffle and hero motion; respect reduced-motion everywhere (including canvas/WebGL). Make SplashCursor and LiquidEther lazy-loaded and/or off by default on mobile or when reduced-motion. No new animation library.

**Icon strategy:** Keep react-icons with named imports; consider lazy-loading the tech carousel (or icons chunk) so hero and nav stay fast.

**Content hierarchy:** Hero: name + “.NET & AI Engineer” (or similar) + one line. Add a short “Focus” line (e.g. Backend, Azure, AI/ML). Order or group tech stack to put .NET, Azure, ML first. Keep “How I Solve”, work, education, projects, contact; optionally add one “Selected projects” with 2–3 curated items and custom copy.

**Performance strategy:** Standard Vite; lazy-load SplashCursor, LiquidEther, and optionally GitHubProjects/ScrollStack. Fix 404 and favicon. No new heavy libraries.

**Deployment compatibility:** Keep `base: '/karim-resume/'` and current workflow; fix 404.html generation and favicon so every build works on GitHub Pages. Test after switching from Rolldown to Vite.

---

## 9. File-by-file execution plan

### Phase 1: Foundation
- **Goals:** Stable build, no deployment breakage, clean repo.
- **Files:** `vite.config.js`, `package.json`, `index.html`, `public/404.html`, `.github/workflows/deploy.yml`, remove or rename `deploy-to-github.bat` / `deploy-to-github.sh`.
- **Add:** Build step or script that outputs `404.html` with current asset hashes (or document Pages 404 → index.html).
- **Migrate:** Vite: replace `rolldown-vite` with `vite` 5.x; remove overrides; run `npm run build` and `npm run preview`, then deploy and test.
- **Test:** `npm run build`, `npm run preview`, open production URL and a non-root path (e.g. /karim-resume/foo) to confirm 404 → SPA. Check favicon.
- **Risks:** Rolldown → Vite may change chunk names or behavior; 404 fix might require workflow or script change.

### Phase 2: Design system
- **Goals:** Tokens and shared primitives; reduce duplication.
- **Files:** New `src/styles/tokens.css` (or similar), `App.css`, component CSS files.
- **Add:** `tokens.css` with --color-*, --space-*, --font-*, --radius-*, --shadow-*, --transition. Optional `Section.jsx` / `Container.jsx` that wrap section + container + title.
- **Migrate:** Replace raw values in App.css and components with var(--token). Unify card styles under one base class + modifiers.
- **Test:** Visual regression; all sections and breakpoints.
- **Risks:** Large diff; ensure no missing spots (e.g. inline styles in CardNav).

### Phase 3: Layout and content
- **Goals:** Clear .NET + AI positioning; single source of truth; remove dead code.
- **Files:** `App.jsx`, `src/components/AnimatedHero.jsx`, `TechStackCarousel.jsx`, data (new file or constants).
- **Add:** Data file or constants for nav, challenges, work, education. Optional “Focus” line in hero.
- **Migrate:** App: import data; render ScrollStack and work/education from data. Remove challenges-accordion block. Delete or use ExperienceCarousel and StarBorder. Tech stack: reorder or group (e.g. .NET/Azure first).
- **Test:** All links and sections; mobile; accessibility (keyboard, screen reader).
- **Risks:** Data shape changes; ensure CardNav hrefs stay correct (e.g. #experience, #projects).

### Phase 4: Visual effects and performance
- **Goals:** Optional heavy effects; lazy load; respect reduced-motion.
- **Files:** `main.jsx`, `App.jsx`, `SplashCursor.jsx`, `LiquidEther.jsx`, `componentCoordinator.js`, `performanceTest.js`, `performanceMonitor.js`.
- **Add:** Lazy wrappers (e.g. React.lazy + Suspense for SplashCursor, LiquidEther). Check `prefers-reduced-motion` and skip or simplify canvas/WebGL when set.
- **Migrate:** Load SplashCursor and LiquidEther after first interaction or when in view (e.g. IntersectionObserver on hero). Simplify or remove componentCoordinator if effects are lazy-loaded.
- **Test:** Lighthouse (performance, accessibility); test with reduced-motion on; test on low-end device or throttled CPU.
- **Risks:** Lazy loading can cause layout shift if not reserved space; reduced-motion path must not break layout.

### Phase 5: Deployment hardening
- **Goals:** Reliable GH Pages deploy; no stale 404; docs.
- **Files:** `.github/workflows/deploy.yml`, `public/404.html` or build script, README or internal doc.
- **Add:** If not done in Phase 1: 404 generation in workflow (e.g. script that reads dist index.html and writes 404.html with same assets). Document that deploy is via Actions; local `npm run deploy` is optional.
- **Migrate:** Ensure workflow uses Node 20, `npm ci`, and `NODE_ENV=production`. Verify artifact path and Pages source.
- **Test:** Push to main, wait for deploy, test root and non-root URLs and 404.
- **Risks:** Pages configuration (e.g. branch, folder) must match artifact.

---

## 10. Final recommendation summary

**Top 5 highest-value changes**
1. **Fix 404 and favicon** – Prevents broken SPA and favicon on every deploy.
2. **Extract design tokens and unify cards/sections** – Clearer system, easier redesign and maintenance.
3. **Single data source for nav, challenges, work, education** – Removes duplication and makes content edits safe.
4. **Lazy-load SplashCursor and LiquidEther and respect reduced-motion** – Big performance and a11y win with minimal content change.
5. **Replace Rolldown with standard Vite** – More predictable builds and compatibility with GH Pages and future plugins.

**Top 5 highest-risk areas**
1. **public/404.html** – Hardcoded hashes break after any build; high risk until fixed.
2. **SplashCursor + LiquidEther** – Both always-on; mobile and low-end devices can stutter or drain battery.
3. **Rolldown → Vite** – Build and chunk names may change; must re-test deploy and 404.
4. **App.jsx size and state** – One big component with many useState/useEffect; refactors can introduce bugs if not done in small steps.
5. **CardNav dropdowns** – Keyboard and focus behavior unclear; changes can affect all nav users.

**Exact order of implementation**
1. Fix 404.html (build-time generation or correct Pages 404 config) and favicon (base-relative).
2. Remove dead code (challenges-accordion block, ExperienceCarousel, StarBorder) and rename or remove deploy scripts.
3. Migrate from Rolldown to Vite; validate build and deploy.
4. Extract design tokens and refactor App.css to use them; introduce Section/Container/Card if desired.
5. Extract content data and refactor App to render from data.
6. Lazy-load SplashCursor and LiquidEther; add reduced-motion check and disable or simplify when set.
7. Refine hero and tech order for .NET + AI positioning.
8. Harden deployment (workflow, docs) and run final regression and performance tests.

---

*End of audit. No files were modified.*
