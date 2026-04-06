# Holistic Humanism — Homepage Design Spec

**Date:** 2026-04-06
**Scope:** Homepage only (`/` and `/en/`). Chapter/part pages are out of scope for this phase.

---

## 1. Project Overview

A philosophical website for *Holistic Humanism* — a framework for living well by integrating body, heart, mind, beliefs, values, will, and expression, and navigating life's tensions across self, relationships, community, and the wider world.

The homepage is a full-page animated slideshow that progressively builds a nested diagram revealing the four layers of human existence: THE SELF, THE RELATIONSHIPS (Bonds), THE COMMUNITY, and THE WORLD.

---

## 2. Tech Stack

| Concern | Choice |
|---|---|
| Framework | Astro 4.x |
| Language | TypeScript (strict) |
| Styling | Plain CSS (no Tailwind) |
| Bundler | Vite (included with Astro) |
| Deployment | GitHub Actions → GitHub Pages |
| Node | 20.x LTS |

No UI framework (React/Vue/Svelte) — interactive animation logic is TypeScript in Astro `<script>` tags.

---

## 3. File Structure

```
src/
  i18n/
    lt.ts               ← Lithuanian slides + UI strings
    en.ts               ← English slides + UI strings
    types.ts            ← shared TypeScript types (Slide, DiagramAction, etc.)
  components/
    Slideshow.astro     ← full-page slideshow container + <script> animation engine
    NavControls.astro   ← right-side up/down arrows + dot indicators
    DiagramStage.astro  ← bottom 30% animated diagram area
  layouts/
    Base.astro          ← <html>, <head>, title bar, language toggle link
  pages/
    index.astro         ← Lithuanian homepage (imports from lt.ts)
    en/
      index.astro       ← English homepage (imports from en.ts)

public/
  fonts/                ← EB Garamond (serif) font files
  CNAME                 ← holistinishumanizmas.org

.github/
  workflows/
    deploy.yml          ← build + deploy to gh-pages branch

astro.config.mjs
tsconfig.json
package.json
```

---

## 4. i18n & Routing

Astro's built-in i18n config:

```js
i18n: {
  defaultLocale: 'lt',
  locales: ['lt', 'en'],
  routing: { prefixDefaultLocale: false }
}
```

- `/` → Lithuanian
- `/en/` → English
- Future chapter pages: `/kuno-skyrius/`, `/en/chapter-body/`

Each language has its own content file (`lt.ts`, `en.ts`) exporting:
- `ui` — site title, language toggle label and href, nav strings
- `slides` — the full 32-slide array

Language toggle in the title bar is a plain `<a href>` — no JavaScript required.

---

## 5. Visual Design

**Style:** Scholarly / Minimal — cream background (`#faf8f2`), serif body font (EB Garamond), ink-tone headings.

**Page layout:**
```
┌─────────────────────────────────────────┐
│  Title bar: site name        [LT | EN]  │  ~48px fixed
├─────────────────────────────────────────┤
│                                         │
│           SLIDE AREA  (~70vh)           │  one slide visible at a time
│                                         │
├─────────────────────────────────────────┤
│       DIAGRAM STAGE  (~30vh)            │  persistent, builds progressively
└─────────────────────────────────────────┘

Navigation: up ▲ / dots / down ▼  — fixed, right side of viewport
```

**Diagram layer colors (Sage & Amber palette):**

| Layer | Background | Border | Chip color |
|---|---|---|---|
| THE WORLD | `#e8f0e4` | `#8aaa80` | `#8aaa80` (sage green) |
| THE COMMUNITY | `#f5e8c4` | `#c8a040` | `#c8a040` (golden amber) |
| THE BONDS | `#fce8d8` | `#d06830` | `#d06830` (terracotta) |
| THE SELF | `#3a2010` | `#5a3018` | cream chips on dark umber |

---

## 6. Slide Data Model

```typescript
// src/i18n/types.ts

type DiagramLayer = 'self' | 'relationships' | 'community' | 'world'

type DiagramAction =
  | { type: 'add-platform'; layer: DiagramLayer }
  | { type: 'add-domain'; layer: DiagramLayer; domain: string }
  | { type: 'complete-layer'; layer: DiagramLayer }
  | { type: 'final-reveal' }
  | null

interface Slide {
  id: string
  type: 'intro' | 'part' | 'chapter' | 'capstone' | 'reveal'
  title: string
  subtitle?: string
  body: string           // may contain simple HTML (e.g. <strong>, <em>, <ul>)
  diagramAction: DiagramAction
}
```

---

## 7. Slide Sequence (32 slides)

| # | Type | Title (EN) | Diagram Action |
|---|---|---|---|
| 1 | intro | What is Humanism? | null |
| 2 | intro | What is Holistic Humanism? | null |
| 3 | part | Part I: The Self | add-platform: self |
| 4 | chapter | Ch 1: Body | add-domain: self / "Body" |
| 5 | chapter | Ch 2: Heart | add-domain: self / "Heart" |
| 6 | chapter | Ch 3: Mind | add-domain: self / "Mind" |
| 7 | chapter | Ch 4: Beliefs | add-domain: self / "Beliefs" |
| 8 | chapter | Ch 5: Expression | add-domain: self / "Expression" |
| 9 | chapter | Ch 6: Values | add-domain: self / "Values" |
| 10 | chapter | Ch 7: Will | add-domain: self / "Will" |
| 11 | capstone | Who Am I? | complete-layer: self |
| 12 | part | Part II: The Relationships | add-platform: relationships |
| 13 | chapter | Ch 8: Attachment | add-domain: relationships / "Attachment" |
| 14 | chapter | Ch 9: Communication | add-domain: relationships / "Communication" |
| 15 | chapter | Ch 10: Trust | add-domain: relationships / "Trust" |
| 16 | chapter | Ch 11: Care | add-domain: relationships / "Care" |
| 17 | chapter | Ch 12: Conflict | add-domain: relationships / "Conflict" |
| 18 | capstone | Who Am I With Others? | complete-layer: relationships |
| 19 | part | Part III: The Community | add-platform: community |
| 20 | chapter | Ch 13: Belonging | add-domain: community / "Belonging" |
| 21 | chapter | Ch 14: Culture | add-domain: community / "Culture" |
| 22 | chapter | Ch 15: Cooperation | add-domain: community / "Cooperation" |
| 23 | chapter | Ch 16: Roles & Status | add-domain: community / "Roles & Status" |
| 24 | capstone | Where Is My Place? | complete-layer: community |
| 25 | part | Part IV: The World | add-platform: world |
| 26 | chapter | Ch 17: Nature | add-domain: world / "Nature" |
| 27 | chapter | Ch 18: Economy | add-domain: world / "Economy" |
| 28 | chapter | Ch 19: Governance | add-domain: world / "Governance" |
| 29 | chapter | Ch 20: Technology | add-domain: world / "Technology" |
| 30 | chapter | Ch 21: History | add-domain: world / "History" |
| 31 | capstone | What Is My Responsibility? | complete-layer: world |
| 32 | reveal | (Final reveal) | final-reveal |

---

## 8. Animation System

### 8.1 Slide Transitions
- Slides stack in a container; only one has `slide--active` class at a time
- **Advance:** current slide → `slide--exiting` (fade + translate up, 300ms ease-out), next → `slide--active` (fade + translate in from below)
- **Retreat:** reverse direction
- Debounce: 400ms between triggers (prevents scroll over-firing)

### 8.2 Domain Chip Fly-In
Triggered when a `chapter` slide becomes active (after slide transition completes):
- A new chip element is created/revealed in the diagram stage
- Animation: `scale(0.6) → scale(1)` + `opacity 0 → 1`, 400ms ease-out, 100ms delay after slide transition

### 8.3 Layer Exit
Triggered when a `complete-layer` action fires (capstone slide reached):
1. A border/outline animates around the current layer (stroke-dashoffset or box-shadow fade-in, 400ms)
2. The entire layer div `translateY`s down off-screen (500ms ease-in)
3. Layer is hidden (`visibility: hidden`) but kept in DOM for final reveal

### 8.4 Final Reveal
Triggered on slide 32 (`final-reveal` action):
- The slide area fades out (`opacity 0`, 400ms)
- The diagram stage expands to fill the full remaining viewport (`100vh - 48px`, 400ms)
- All 4 layer divs become visible simultaneously
- They animate from their off-screen positions into their final nested positions
- Staggered: WORLD (0ms delay) → COMMUNITY (100ms) → BONDS (200ms) → SELF (300ms)
- Duration: 600ms each, ease-out
- Result: full nested diagram fills the viewport below the title bar

### 8.5 Navigation
```
mousewheel (throttled)  →  advance / retreat
arrow down button       →  advance
arrow up button         →  retreat
dot click               →  jump to slide N (instantly restores diagram state for N, no animation replay)
```

---

## 9. GitHub Pages Deployment

```yaml
# .github/workflows/deploy.yml
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm run build
      - uses: actions/deploy-pages@v4
        with: { folder: dist }
```

`astro.config.mjs` sets `site: 'https://holistinishumanizmas.org'`.
`public/CNAME` contains `holistinishumanizmas.org`.

---

## 10. Out of Scope (this phase)

- Chapter/part detail pages
- Contact or about pages
- Search
- Dark mode
- Mobile-specific layout (responsive is fine, but no mobile-first redesign)
