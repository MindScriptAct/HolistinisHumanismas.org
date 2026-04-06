# Holistic Humanism Homepage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Holistic Humanism homepage — a full-page bilingual (Lithuanian/English) animated slideshow that progressively constructs a nested diagram of human existence, then deploys to GitHub Pages via Astro + TypeScript.

**Architecture:** Astro project with TypeScript strict mode. All interactive logic (slide transitions, diagram build, animations) lives in TypeScript modules imported via Astro `<script>` tags. Two separate HTML structures handle the build-mode diagram (one layer at a time) and the final nested diagram (all layers revealed). Content lives in `src/i18n/lt.ts` and `src/i18n/en.ts` — both pages import from their respective file and pass data to the shared `Slideshow` component.

**Tech Stack:** Astro 4.x, TypeScript (strict), plain CSS, Vite (bundled with Astro), Vitest for unit tests, GitHub Actions + GitHub Pages for deployment.

---

## File Map

| File | Responsibility |
|---|---|
| `src/i18n/types.ts` | Shared TypeScript types: `Slide`, `DiagramAction`, `DiagramLayer`, `UiStrings` |
| `src/i18n/en.ts` | All 32 English slides + English UI strings |
| `src/i18n/lt.ts` | All 32 Lithuanian slides + Lithuanian UI strings |
| `src/lib/diagram-state.ts` | Pure logic: tracks diagram build state, no DOM |
| `src/lib/slide-engine.ts` | DOM animation engine: slide transitions, diagram animations, event handling |
| `src/styles/global.css` | Global reset, typography, CSS custom properties (colours, spacing) |
| `src/layouts/Base.astro` | `<html>`, `<head>`, title bar with language toggle, imports global CSS |
| `src/components/Slideshow.astro` | Full-page slideshow container; renders slides + diagram; boots slide engine |
| `src/components/NavControls.astro` | Right-side up/down arrows + dot indicators |
| `src/components/DiagramStage.astro` | Bottom 30% diagram area: build view (one layer) + final nested view |
| `src/pages/index.astro` | Lithuanian homepage — passes `lt` data to Slideshow |
| `src/pages/en/index.astro` | English homepage — passes `en` data to Slideshow |
| `src/tests/diagram-state.test.ts` | Vitest unit tests for `DiagramState` |
| `.github/workflows/deploy.yml` | Build + deploy to GitHub Pages on push to `main` |
| `public/CNAME` | Custom domain for GitHub Pages |

---

## Task 1: Scaffold Astro Project

**Files:**
- Create: `astro.config.mjs`
- Create: `tsconfig.json`
- Create: `package.json`
- Create: `.gitignore`

- [ ] **Step 1: Create the Astro project**

Run in the repo root (`C:/aHumanistSpace/HolistinisHumanismas.org`):

```bash
npm create astro@latest . -- --template minimal --typescript strict --install --git false
```

When prompted "How would you like to start your new project?" choose **Empty**. TypeScript: **Strict**. When asked about installing dependencies: **Yes**.

Expected output ends with: `✔ Project initialised!`

- [ ] **Step 2: Verify it starts**

```bash
npm run dev
```

Expected: server starts at `http://localhost:4321`, no errors.

Stop the server (`Ctrl+C`).

- [ ] **Step 3: Replace `astro.config.mjs` with i18n + GitHub Pages config**

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://holistinishumanizmas.org',
  i18n: {
    defaultLocale: 'lt',
    locales: ['lt', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  build: {
    assets: 'assets',
  },
});
```

- [ ] **Step 4: Install Vitest for unit testing**

```bash
npm install -D vitest
```

- [ ] **Step 5: Add test script to `package.json`**

Open `package.json`. Find the `"scripts"` section and add:

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 6: Create `.gitignore`**

```
node_modules/
dist/
.astro/
.env
.env.*
!.env.example
.superpowers/
```

- [ ] **Step 7: Install font package**

```bash
npm install @fontsource/eb-garamond
```

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: scaffold Astro project with TypeScript, i18n, Vitest"
```

---

## Task 2: TypeScript Types

**Files:**
- Create: `src/i18n/types.ts`

- [ ] **Step 1: Create the types file**

```typescript
// src/i18n/types.ts

export type DiagramLayer = 'self' | 'relationships' | 'community' | 'world'

export type DiagramAction =
  | { type: 'add-platform'; layer: DiagramLayer }
  | { type: 'add-domain'; layer: DiagramLayer; domain: string }
  | { type: 'complete-layer'; layer: DiagramLayer }
  | { type: 'final-reveal' }
  | null

export type SlideType = 'intro' | 'part' | 'chapter' | 'capstone' | 'reveal'

export interface Slide {
  id: string
  type: SlideType
  title: string
  subtitle?: string
  body: string
  diagramAction: DiagramAction
}

export interface UiStrings {
  siteTitle: string
  langToggleLabel: string
  langToggleHref: string
  scrollHint: string
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx astro check
```

Expected: `No errors`.

- [ ] **Step 3: Commit**

```bash
git add src/i18n/types.ts
git commit -m "feat: add shared TypeScript types for slides and diagram"
```

---

## Task 3: DiagramState Logic + Tests

**Files:**
- Create: `src/lib/diagram-state.ts`
- Create: `src/tests/diagram-state.test.ts`

- [ ] **Step 1: Write the failing tests**

```typescript
// src/tests/diagram-state.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { DiagramState } from '../lib/diagram-state'
import type { Slide } from '../i18n/types'

describe('DiagramState', () => {
  let state: DiagramState

  beforeEach(() => {
    state = new DiagramState()
  })

  it('starts with all layers empty', () => {
    expect(state.getLayer('self')).toEqual({ domains: [], completed: false, pushed: false })
    expect(state.getLayer('world')).toEqual({ domains: [], completed: false, pushed: false })
  })

  it('adds a domain to a layer', () => {
    state.addDomain('self', 'Body')
    expect(state.getLayer('self').domains).toEqual(['Body'])
  })

  it('does not add duplicate domains', () => {
    state.addDomain('self', 'Body')
    state.addDomain('self', 'Body')
    expect(state.getLayer('self').domains).toHaveLength(1)
  })

  it('marks a layer as completed', () => {
    state.completeLayer('self')
    expect(state.getLayer('self').completed).toBe(true)
  })

  it('marks a layer as pushed', () => {
    state.pushLayer('self')
    expect(state.getLayer('self').pushed).toBe(true)
  })

  it('resets all layers', () => {
    state.addDomain('self', 'Body')
    state.completeLayer('self')
    state.reset()
    expect(state.getLayer('self').domains).toEqual([])
    expect(state.getLayer('self').completed).toBe(false)
  })

  it('restores state from a slide array up to target index', () => {
    const slides: Partial<Slide>[] = [
      { diagramAction: null },
      { diagramAction: { type: 'add-platform', layer: 'self' } },
      { diagramAction: { type: 'add-domain', layer: 'self', domain: 'Body' } },
      { diagramAction: { type: 'add-domain', layer: 'self', domain: 'Mind' } },
    ]
    state.restoreToIndex(slides as Slide[], 3)
    expect(state.getLayer('self').domains).toEqual(['Body', 'Mind'])
  })

  it('restoreToIndex stops at target index (exclusive of later slides)', () => {
    const slides: Partial<Slide>[] = [
      { diagramAction: null },
      { diagramAction: { type: 'add-platform', layer: 'self' } },
      { diagramAction: { type: 'add-domain', layer: 'self', domain: 'Body' } },
      { diagramAction: { type: 'add-domain', layer: 'self', domain: 'Mind' } },
    ]
    state.restoreToIndex(slides as Slide[], 2)
    expect(state.getLayer('self').domains).toEqual(['Body'])
  })
})
```

- [ ] **Step 2: Run tests — verify they fail**

```bash
npm test
```

Expected: `FAIL src/tests/diagram-state.test.ts` — `Cannot find module '../lib/diagram-state'`.

- [ ] **Step 3: Implement DiagramState**

```typescript
// src/lib/diagram-state.ts
import type { DiagramLayer, Slide } from '../i18n/types'

export interface LayerState {
  domains: string[]
  completed: boolean
  pushed: boolean
}

const LAYERS: DiagramLayer[] = ['self', 'relationships', 'community', 'world']

export class DiagramState {
  private layers: Map<DiagramLayer, LayerState>

  constructor() {
    this.layers = new Map(
      LAYERS.map(layer => [layer, { domains: [], completed: false, pushed: false }])
    )
  }

  getLayer(layer: DiagramLayer): LayerState {
    return this.layers.get(layer)!
  }

  addDomain(layer: DiagramLayer, domain: string): void {
    const l = this.layers.get(layer)!
    if (!l.domains.includes(domain)) {
      l.domains.push(domain)
    }
  }

  completeLayer(layer: DiagramLayer): void {
    this.layers.get(layer)!.completed = true
  }

  pushLayer(layer: DiagramLayer): void {
    this.layers.get(layer)!.pushed = true
  }

  reset(): void {
    LAYERS.forEach(layer => {
      this.layers.set(layer, { domains: [], completed: false, pushed: false })
    })
  }

  restoreToIndex(slides: Slide[], targetIndex: number): void {
    this.reset()
    for (let i = 0; i <= targetIndex; i++) {
      const action = slides[i]?.diagramAction
      if (!action) continue
      if (action.type === 'add-domain') this.addDomain(action.layer, action.domain)
      if (action.type === 'complete-layer') this.completeLayer(action.layer)
      if (action.type === 'add-platform') { /* no state change needed for platform */ }
    }
  }
}
```

- [ ] **Step 4: Run tests — verify they pass**

```bash
npm test
```

Expected: `PASS src/tests/diagram-state.test.ts` — 8 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/lib/diagram-state.ts src/tests/diagram-state.test.ts
git commit -m "feat: add DiagramState logic with tests"
```

---

## Task 4: English Slide Content

**Files:**
- Create: `src/i18n/en.ts`

- [ ] **Step 1: Create the English content file**

```typescript
// src/i18n/en.ts
import type { Slide, UiStrings } from './types'

export const ui: UiStrings = {
  siteTitle: 'Holistic Humanism',
  langToggleLabel: 'LT',
  langToggleHref: '/',
  scrollHint: 'Scroll to explore',
}

export const slides: Slide[] = [
  {
    id: 'what-is-humanism',
    type: 'intro',
    title: 'What is Humanism?',
    body: 'Humanism is the view that meaning, purpose, values, morality, identity, and social order are shaped by human beings through reason, experience, and empathy, rather than assigned by divine authority, natural law, cosmic destiny, or other transcendent sources.',
    diagramAction: null,
  },
  {
    id: 'what-is-holistic-humanism',
    type: 'intro',
    title: 'What is Holistic Humanism?',
    body: 'Holistic Humanism is a framework for living well by integrating body, heart, mind, beliefs, values, will, and expression, and by navigating life\'s tensions with awareness, care, and responsibility across the inner self, relationships, communities, and the wider world.',
    diagramAction: null,
  },
  {
    id: 'part-1',
    type: 'part',
    title: 'Part I: The Self',
    subtitle: '"Who am I?"',
    body: 'The most intimate territory — just you, with yourself.',
    diagramAction: { type: 'add-platform', layer: 'self' },
  },
  {
    id: 'ch-body',
    type: 'chapter',
    title: 'Ch 1: Body',
    subtitle: 'How do I inhabit my physical existence?',
    body: 'Everything else in your life runs on this. Health, energy, sleep, movement, sensation, pain, aging, sexuality — the body is not a vehicle. It is you.',
    diagramAction: { type: 'add-domain', layer: 'self', domain: 'Body' },
  },
  {
    id: 'ch-heart',
    type: 'chapter',
    title: 'Ch 2: Heart',
    subtitle: 'How do I feel and connect emotionally?',
    body: 'Two registers, both real: <strong>Emotions</strong> — mood, love, grief, empathy, shame, trauma, regulation. <strong>Awe and wonder</strong> — numinous experience, beauty that stops you, the feeling of something vast.',
    diagramAction: { type: 'add-domain', layer: 'self', domain: 'Heart' },
  },
  {
    id: 'ch-mind',
    type: 'chapter',
    title: 'Ch 3: Mind',
    subtitle: 'How do I think and know?',
    body: 'Attention, bias, memory, logic, learning, curiosity, habits of thought. The gap between what you think you know and what you actually know.',
    diagramAction: { type: 'add-domain', layer: 'self', domain: 'Mind' },
  },
  {
    id: 'ch-beliefs',
    type: 'chapter',
    title: 'Ch 4: Beliefs',
    subtitle: 'What do I hold to be true about reality?',
    body: 'Within the Unknowable, humans have the right to create beliefs, rituals, and meaning. Religion, faith, and constructed meaning are legitimate responses to permanent uncertainty.',
    diagramAction: { type: 'add-domain', layer: 'self', domain: 'Beliefs' },
  },
  {
    id: 'ch-expression',
    type: 'chapter',
    title: 'Ch 5: Expression',
    subtitle: 'How do I create, enjoy, and express?',
    body: 'Creativity, art, humor, play, craft, imagination, beauty, sensory pleasure. The part of you that makes things for the joy of making them.',
    diagramAction: { type: 'add-domain', layer: 'self', domain: 'Expression' },
  },
  {
    id: 'ch-values',
    type: 'chapter',
    title: 'Ch 6: Values',
    subtitle: 'What do I hold to be worth caring about?',
    body: 'Your moral principles. Your conscience. What you protect, what you sacrifice for, what you cannot compromise. Values are not abstract — they are visible in what you actually do.',
    diagramAction: { type: 'add-domain', layer: 'self', domain: 'Values' },
  },
  {
    id: 'ch-will',
    type: 'chapter',
    title: 'Ch 7: Will',
    subtitle: 'How do I direct my life and persist?',
    body: 'Agency, intention, discipline, courage, decision-making, resilience. The domain that asks: do you steer your life, or does life steer you?',
    diagramAction: { type: 'add-domain', layer: 'self', domain: 'Will' },
  },
  {
    id: 'capstone-self',
    type: 'capstone',
    title: '"Who Am I?"',
    subtitle: 'What emerges when I see all of this together?',
    body: 'Self-concept, personal narrative, authenticity, boundaries. The gap between who I am and who I am becoming.',
    diagramAction: { type: 'complete-layer', layer: 'self' },
  },
  {
    id: 'part-2',
    type: 'part',
    title: 'Part II: The Relationships',
    subtitle: '"Who am I with others?"',
    body: 'The space between you and the people you let close.',
    diagramAction: { type: 'add-platform', layer: 'relationships' },
  },
  {
    id: 'ch-attachment',
    type: 'chapter',
    title: 'Ch 8: Attachment',
    subtitle: 'How do I bond?',
    body: 'Romantic love, friendship, kinship, mentorship. Who you let in. Who you keep out. How you hold on and let go.',
    diagramAction: { type: 'add-domain', layer: 'relationships', domain: 'Attachment' },
  },
  {
    id: 'ch-communication',
    type: 'chapter',
    title: 'Ch 9: Communication',
    subtitle: 'How do I share meaning?',
    body: 'Talking, listening, being understood, being misunderstood. The gap between what you mean and what the other person hears.',
    diagramAction: { type: 'add-domain', layer: 'relationships', domain: 'Communication' },
  },
  {
    id: 'ch-trust',
    type: 'chapter',
    title: 'Ch 10: Trust',
    subtitle: 'Who can I rely on?',
    body: 'Loyalty, vulnerability, promises kept and broken, betrayal, repair. Trust is not given — it is built, tested, broken, and sometimes rebuilt.',
    diagramAction: { type: 'add-domain', layer: 'relationships', domain: 'Trust' },
  },
  {
    id: 'ch-care',
    type: 'chapter',
    title: 'Ch 11: Care',
    subtitle: 'How do I nurture and receive nurture?',
    body: 'Support, sacrifice, presence, empathy, burden-sharing. Knowing what someone needs — and letting yourself be helped.',
    diagramAction: { type: 'add-domain', layer: 'relationships', domain: 'Care' },
  },
  {
    id: 'ch-conflict',
    type: 'chapter',
    title: 'Ch 12: Conflict',
    subtitle: 'How do I navigate difference with people I love?',
    body: 'Disagreement, hurt, boundaries, forgiveness, negotiation. When to fight. When to yield. When to leave.',
    diagramAction: { type: 'add-domain', layer: 'relationships', domain: 'Conflict' },
  },
  {
    id: 'capstone-relationships',
    type: 'capstone',
    title: '"Who Am I With Others?"',
    subtitle: 'How do my closest people shape who I become?',
    body: 'The relational self — who I am alone vs. who I am with the people I love. Being known. Knowing someone else. The "us" that emerges between two people.',
    diagramAction: { type: 'complete-layer', layer: 'relationships' },
  },
  {
    id: 'part-3',
    type: 'part',
    title: 'Part III: The Community',
    subtitle: '"Where do I belong?"',
    body: 'About groups — people who share identity, norms, or purpose.',
    diagramAction: { type: 'add-platform', layer: 'community' },
  },
  {
    id: 'ch-belonging',
    type: 'chapter',
    title: 'Ch 13: Belonging',
    subtitle: 'Who are my people?',
    body: 'Group identity, inclusion and exclusion, solidarity, tribes. Finding where you fit — and the cost of staying somewhere you don\'t.',
    diagramAction: { type: 'add-domain', layer: 'community', domain: 'Belonging' },
  },
  {
    id: 'ch-culture',
    type: 'chapter',
    title: 'Ch 14: Culture',
    subtitle: 'What stories and norms surround me?',
    body: 'Traditions, rituals, symbols, language, ideology, invisible rules. The water you swim in — mostly unseen, always shaping.',
    diagramAction: { type: 'add-domain', layer: 'community', domain: 'Culture' },
  },
  {
    id: 'ch-cooperation',
    type: 'chapter',
    title: 'Ch 15: Cooperation',
    subtitle: 'How do we act together?',
    body: 'Collective action, mutual aid, shared goals, coordination, compromise. The challenge: aligning many wills toward one purpose.',
    diagramAction: { type: 'add-domain', layer: 'community', domain: 'Cooperation' },
  },
  {
    id: 'ch-roles',
    type: 'chapter',
    title: 'Ch 16: Roles & Status',
    subtitle: 'What position do I hold in this group?',
    body: 'Leader, follower, insider, outsider, elder, newcomer. Who is respected. Who is overlooked. How roles are assigned — by choice, ability, birth, or accident.',
    diagramAction: { type: 'add-domain', layer: 'community', domain: 'Roles & Status' },
  },
  {
    id: 'capstone-community',
    type: 'capstone',
    title: '"Where Is My Place?"',
    subtitle: 'What role do I play in the groups I belong to?',
    body: 'My contribution. The tension between fitting in and standing out. What my communities need from me — and what I need from them.',
    diagramAction: { type: 'complete-layer', layer: 'community' },
  },
  {
    id: 'part-4',
    type: 'part',
    title: 'Part IV: The World',
    subtitle: '"What is my responsibility?"',
    body: 'The systems and forces that surround every human life.',
    diagramAction: { type: 'add-platform', layer: 'world' },
  },
  {
    id: 'ch-nature',
    type: 'chapter',
    title: 'Ch 17: Nature',
    subtitle: 'What is my relationship to the living planet?',
    body: 'Ecosystems, climate, animals, land, food, sustainability. Awe at the natural world — and the responsibility that comes with it.',
    diagramAction: { type: 'add-domain', layer: 'world', domain: 'Nature' },
  },
  {
    id: 'ch-economy',
    type: 'chapter',
    title: 'Ch 18: Economy',
    subtitle: 'How do resources and labor flow?',
    body: 'Work, money, class, markets, poverty, wealth, ownership. The system everyone lives inside — and almost no one fully chose.',
    diagramAction: { type: 'add-domain', layer: 'world', domain: 'Economy' },
  },
  {
    id: 'ch-governance',
    type: 'chapter',
    title: 'Ch 19: Governance',
    subtitle: 'How are we ruled — and how do we fight over it?',
    body: 'Law, rights, justice, institutions, politics, democracy, authoritarianism. The rules that govern us — and the contest over who makes them.',
    diagramAction: { type: 'add-domain', layer: 'world', domain: 'Governance' },
  },
  {
    id: 'ch-technology',
    type: 'chapter',
    title: 'Ch 20: Technology',
    subtitle: 'What tools extend and constrain us?',
    body: 'Machines, AI, algorithms, media, surveillance, infrastructure, enhancement. Technology is never neutral — every tool shapes the person using it.',
    diagramAction: { type: 'add-domain', layer: 'world', domain: 'Technology' },
  },
  {
    id: 'ch-history',
    type: 'chapter',
    title: 'Ch 21: History',
    subtitle: 'What past shapes our present?',
    body: 'Collective memory, trauma, progress, legacy, ancestors. You inherit more than genes — you inherit stories, wounds, and possibilities.',
    diagramAction: { type: 'add-domain', layer: 'world', domain: 'History' },
  },
  {
    id: 'capstone-world',
    type: 'capstone',
    title: '"What Is My Responsibility?"',
    subtitle: 'What do I owe the world beyond my circle?',
    body: 'Civic identity, global citizenship, stewardship, legacy. The tension between living your personal life and contributing to something larger.',
    diagramAction: { type: 'complete-layer', layer: 'world' },
  },
  {
    id: 'final-reveal',
    type: 'reveal',
    title: 'The Human Condition',
    body: '',
    diagramAction: { type: 'final-reveal' },
  },
]
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx astro check
```

Expected: `No errors`.

- [ ] **Step 3: Commit**

```bash
git add src/i18n/en.ts
git commit -m "feat: add English slide content (32 slides)"
```

---

## Task 5: Lithuanian Slide Content

**Files:**
- Create: `src/i18n/lt.ts`

> **Note for the project owner:** This file is pre-filled with English text as a placeholder. Replace each `title`, `subtitle`, and `body` string with the Lithuanian translation. The `id`, `type`, and `diagramAction` fields must not be changed.

- [ ] **Step 1: Create the Lithuanian content file**

```typescript
// src/i18n/lt.ts
import type { Slide, UiStrings } from './types'

export const ui: UiStrings = {
  siteTitle: 'Holistinis Humanizmas',
  langToggleLabel: 'EN',
  langToggleHref: '/en/',
  scrollHint: 'Slinkite žemyn',
}

export const slides: Slide[] = [
  {
    id: 'what-is-humanism',
    type: 'intro',
    title: 'Kas yra Humanizmas?',
    body: '<!-- TODO: Lithuanian translation -->Humanism is the view that meaning, purpose, values, morality, identity, and social order are shaped by human beings through reason, experience, and empathy, rather than assigned by divine authority, natural law, cosmic destiny, or other transcendent sources.',
    diagramAction: null,
  },
  {
    id: 'what-is-holistic-humanism',
    type: 'intro',
    title: 'Kas yra Holistinis Humanizmas?',
    body: '<!-- TODO: Lithuanian translation -->Holistic Humanism is a framework for living well by integrating body, heart, mind, beliefs, values, will, and expression.',
    diagramAction: null,
  },
  {
    id: 'part-1',
    type: 'part',
    title: 'I dalis: Savastis',
    subtitle: '"Kas aš esu?"',
    body: 'Intymiausias teritorija — tik jūs, su savimi.',
    diagramAction: { type: 'add-platform', layer: 'self' },
  },
  {
    id: 'ch-body',
    type: 'chapter',
    title: '1 sk.: Kūnas',
    subtitle: 'Kaip aš gyvenu savo fizinę egzistenciją?',
    body: '<!-- TODO: Lithuanian translation -->Everything else in your life runs on this.',
    diagramAction: { type: 'add-domain', layer: 'self', domain: 'Kūnas' },
  },
  {
    id: 'ch-heart',
    type: 'chapter',
    title: '2 sk.: Širdis',
    subtitle: 'Kaip jaučiuosi ir emociškai ryšausi?',
    body: '<!-- TODO: Lithuanian translation -->Two registers, both real.',
    diagramAction: { type: 'add-domain', layer: 'self', domain: 'Širdis' },
  },
  {
    id: 'ch-mind',
    type: 'chapter',
    title: '3 sk.: Protas',
    subtitle: 'Kaip mąstau ir pažįstu?',
    body: '<!-- TODO: Lithuanian translation -->Attention, bias, memory, logic.',
    diagramAction: { type: 'add-domain', layer: 'self', domain: 'Protas' },
  },
  {
    id: 'ch-beliefs',
    type: 'chapter',
    title: '4 sk.: Įsitikinimai',
    subtitle: 'Ką laikau tikra apie tikrovę?',
    body: '<!-- TODO: Lithuanian translation -->Within the Unknowable, humans have the right to create beliefs.',
    diagramAction: { type: 'add-domain', layer: 'self', domain: 'Įsitikinimai' },
  },
  {
    id: 'ch-expression',
    type: 'chapter',
    title: '5 sk.: Raiška',
    subtitle: 'Kaip kuriu, džiaugiuosi ir reiškiuosi?',
    body: '<!-- TODO: Lithuanian translation -->Creativity, art, humor, play.',
    diagramAction: { type: 'add-domain', layer: 'self', domain: 'Raiška' },
  },
  {
    id: 'ch-values',
    type: 'chapter',
    title: '6 sk.: Vertybės',
    subtitle: 'Kas man svarbu?',
    body: '<!-- TODO: Lithuanian translation -->Your moral principles.',
    diagramAction: { type: 'add-domain', layer: 'self', domain: 'Vertybės' },
  },
  {
    id: 'ch-will',
    type: 'chapter',
    title: '7 sk.: Valia',
    subtitle: 'Kaip valdau savo gyvenimą?',
    body: '<!-- TODO: Lithuanian translation -->Agency, intention, discipline, courage.',
    diagramAction: { type: 'add-domain', layer: 'self', domain: 'Valia' },
  },
  {
    id: 'capstone-self',
    type: 'capstone',
    title: '"Kas aš esu?"',
    subtitle: 'Kas atsiskleidžia, kai visa tai matau kartu?',
    body: '<!-- TODO: Lithuanian translation -->Self-concept, personal narrative, authenticity, boundaries.',
    diagramAction: { type: 'complete-layer', layer: 'self' },
  },
  {
    id: 'part-2',
    type: 'part',
    title: 'II dalis: Santykiai',
    subtitle: '"Kas aš esu su kitais?"',
    body: 'Erdvė tarp jūsų ir artimiausiųjų žmonių.',
    diagramAction: { type: 'add-platform', layer: 'relationships' },
  },
  {
    id: 'ch-attachment',
    type: 'chapter',
    title: '8 sk.: Prisirišimas',
    subtitle: 'Kaip kuriu ryšius?',
    body: '<!-- TODO: Lithuanian translation -->Romantic love, friendship, kinship.',
    diagramAction: { type: 'add-domain', layer: 'relationships', domain: 'Prisirišimas' },
  },
  {
    id: 'ch-communication',
    type: 'chapter',
    title: '9 sk.: Komunikacija',
    subtitle: 'Kaip dalinuosi prasme?',
    body: '<!-- TODO: Lithuanian translation -->Talking, listening, being understood.',
    diagramAction: { type: 'add-domain', layer: 'relationships', domain: 'Komunikacija' },
  },
  {
    id: 'ch-trust',
    type: 'chapter',
    title: '10 sk.: Pasitikėjimas',
    subtitle: 'Kuo galiu pasikliauti?',
    body: '<!-- TODO: Lithuanian translation -->Loyalty, vulnerability, promises kept and broken.',
    diagramAction: { type: 'add-domain', layer: 'relationships', domain: 'Pasitikėjimas' },
  },
  {
    id: 'ch-care',
    type: 'chapter',
    title: '11 sk.: Rūpestis',
    subtitle: 'Kaip puoselėju ir priimu globą?',
    body: '<!-- TODO: Lithuanian translation -->Support, sacrifice, presence, empathy.',
    diagramAction: { type: 'add-domain', layer: 'relationships', domain: 'Rūpestis' },
  },
  {
    id: 'ch-conflict',
    type: 'chapter',
    title: '12 sk.: Konfliktas',
    subtitle: 'Kaip sprendžiu nesutarimus su artimaisiais?',
    body: '<!-- TODO: Lithuanian translation -->Disagreement, hurt, boundaries, forgiveness.',
    diagramAction: { type: 'add-domain', layer: 'relationships', domain: 'Konfliktas' },
  },
  {
    id: 'capstone-relationships',
    type: 'capstone',
    title: '"Kas aš esu su kitais?"',
    subtitle: 'Kaip artimiausi žmonės formuoja mane?',
    body: '<!-- TODO: Lithuanian translation -->The relational self.',
    diagramAction: { type: 'complete-layer', layer: 'relationships' },
  },
  {
    id: 'part-3',
    type: 'part',
    title: 'III dalis: Bendruomenė',
    subtitle: '"Kur aš priklausau?"',
    body: 'Apie grupes — žmones, kurie dalinasi tapatumu, normomis ar tikslu.',
    diagramAction: { type: 'add-platform', layer: 'community' },
  },
  {
    id: 'ch-belonging',
    type: 'chapter',
    title: '13 sk.: Priklausomybė',
    subtitle: 'Kas yra mano žmonės?',
    body: '<!-- TODO: Lithuanian translation -->Group identity, inclusion and exclusion.',
    diagramAction: { type: 'add-domain', layer: 'community', domain: 'Priklausomybė' },
  },
  {
    id: 'ch-culture',
    type: 'chapter',
    title: '14 sk.: Kultūra',
    subtitle: 'Kokios istorijos ir normos mane supa?',
    body: '<!-- TODO: Lithuanian translation -->Traditions, rituals, symbols, language.',
    diagramAction: { type: 'add-domain', layer: 'community', domain: 'Kultūra' },
  },
  {
    id: 'ch-cooperation',
    type: 'chapter',
    title: '15 sk.: Bendradarbiavimas',
    subtitle: 'Kaip veikiame kartu?',
    body: '<!-- TODO: Lithuanian translation -->Collective action, mutual aid, shared goals.',
    diagramAction: { type: 'add-domain', layer: 'community', domain: 'Bendradarbiavimas' },
  },
  {
    id: 'ch-roles',
    type: 'chapter',
    title: '16 sk.: Vaidmenys ir statusas',
    subtitle: 'Kokią poziciją užimu šioje grupėje?',
    body: '<!-- TODO: Lithuanian translation -->Leader, follower, insider, outsider.',
    diagramAction: { type: 'add-domain', layer: 'community', domain: 'Vaidmenys' },
  },
  {
    id: 'capstone-community',
    type: 'capstone',
    title: '"Kur yra mano vieta?"',
    subtitle: 'Kokį vaidmenį atlieku savo bendruomenėse?',
    body: '<!-- TODO: Lithuanian translation -->My contribution.',
    diagramAction: { type: 'complete-layer', layer: 'community' },
  },
  {
    id: 'part-4',
    type: 'part',
    title: 'IV dalis: Pasaulis',
    subtitle: '"Kokia mano atsakomybė?"',
    body: 'Sistemos ir jėgos, supančios kiekvieną žmogaus gyvenimą.',
    diagramAction: { type: 'add-platform', layer: 'world' },
  },
  {
    id: 'ch-nature',
    type: 'chapter',
    title: '17 sk.: Gamta',
    subtitle: 'Koks mano santykis su gyvąja planeta?',
    body: '<!-- TODO: Lithuanian translation -->Ecosystems, climate, animals, land.',
    diagramAction: { type: 'add-domain', layer: 'world', domain: 'Gamta' },
  },
  {
    id: 'ch-economy',
    type: 'chapter',
    title: '18 sk.: Ekonomika',
    subtitle: 'Kaip teka ištekliai ir darbas?',
    body: '<!-- TODO: Lithuanian translation -->Work, money, class, markets.',
    diagramAction: { type: 'add-domain', layer: 'world', domain: 'Ekonomika' },
  },
  {
    id: 'ch-governance',
    type: 'chapter',
    title: '19 sk.: Valdymas',
    subtitle: 'Kaip mus valdo ir kaip mes dėl to kovojame?',
    body: '<!-- TODO: Lithuanian translation -->Law, rights, justice, institutions.',
    diagramAction: { type: 'add-domain', layer: 'world', domain: 'Valdymas' },
  },
  {
    id: 'ch-technology',
    type: 'chapter',
    title: '20 sk.: Technologijos',
    subtitle: 'Kokie įrankiai mus pratęsia ir suvaržo?',
    body: '<!-- TODO: Lithuanian translation -->Machines, AI, algorithms, media.',
    diagramAction: { type: 'add-domain', layer: 'world', domain: 'Technologijos' },
  },
  {
    id: 'ch-history',
    type: 'chapter',
    title: '21 sk.: Istorija',
    subtitle: 'Kokia praeitis formuoja mūsų dabartį?',
    body: '<!-- TODO: Lithuanian translation -->Collective memory, trauma, progress, legacy.',
    diagramAction: { type: 'add-domain', layer: 'world', domain: 'Istorija' },
  },
  {
    id: 'capstone-world',
    type: 'capstone',
    title: '"Kokia mano atsakomybė?"',
    subtitle: 'Ką skolingas pasauliui už savo rato ribų?',
    body: '<!-- TODO: Lithuanian translation -->Civic identity, global citizenship, stewardship.',
    diagramAction: { type: 'complete-layer', layer: 'world' },
  },
  {
    id: 'final-reveal',
    type: 'reveal',
    title: 'Žmogaus būklė',
    body: '',
    diagramAction: { type: 'final-reveal' },
  },
]
```

- [ ] **Step 2: Commit**

```bash
git add src/i18n/lt.ts
git commit -m "feat: add Lithuanian slide content (scaffold — translations needed)"
```

---

## Task 6: Global CSS + Fonts

**Files:**
- Create: `src/styles/global.css`

- [ ] **Step 1: Create the global stylesheet**

```css
/* src/styles/global.css */

/* ─── Fonts ─────────────────────────────────────── */
@import '@fontsource/eb-garamond/400.css';
@import '@fontsource/eb-garamond/400-italic.css';
@import '@fontsource/eb-garamond/600.css';

/* ─── Custom Properties ─────────────────────────── */
:root {
  --color-bg:         #faf8f2;
  --color-ink:        #2c2416;
  --color-ink-soft:   #6a5a40;
  --color-ink-faint:  #b0a080;
  --color-border:     #d8d0b8;

  /* Diagram layer colours */
  --color-world-bg:        #e8f0e4;
  --color-world-border:    #8aaa80;
  --color-world-chip:      #8aaa80;
  --color-community-bg:    #f5e8c4;
  --color-community-border:#c8a040;
  --color-community-chip:  #c8a040;
  --color-bonds-bg:        #fce8d8;
  --color-bonds-border:    #d06830;
  --color-bonds-chip:      #d06830;
  --color-self-bg:         #3a2010;
  --color-self-border:     #5a3018;
  --color-self-chip-bg:    #f8e8d0;
  --color-self-chip-text:  #3a2010;

  --font-serif: 'EB Garamond', Georgia, serif;
  --titlebar-h: 52px;
}

/* ─── Reset ─────────────────────────────────────── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

html, body {
  height: 100%;
  overflow: hidden; /* page does not scroll — slides handle all navigation */
  background: var(--color-bg);
  color: var(--color-ink);
  font-family: var(--font-serif);
  -webkit-font-smoothing: antialiased;
}

/* ─── Title bar ──────────────────────────────────── */
.titlebar {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: var(--titlebar-h);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2rem;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-bg);
  z-index: 100;
}

.titlebar__name {
  font-size: 1.05rem;
  letter-spacing: 0.04em;
  color: var(--color-ink);
  text-decoration: none;
}

.titlebar__lang {
  font-size: 0.78rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-ink-soft);
  text-decoration: none;
  border: 1px solid var(--color-border);
  padding: 4px 10px;
  border-radius: 2px;
  transition: color 150ms, border-color 150ms;
}

.titlebar__lang:hover {
  color: var(--color-ink);
  border-color: var(--color-ink-soft);
}

/* ─── Main layout ────────────────────────────────── */
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding-top: var(--titlebar-h);
}
```

- [ ] **Step 2: Commit**

```bash
git add src/styles/global.css
git commit -m "feat: add global CSS with scholarly minimal design and custom properties"
```

---

## Task 7: Base Layout

**Files:**
- Create: `src/layouts/Base.astro`

- [ ] **Step 1: Create Base.astro**

```astro
---
// src/layouts/Base.astro
import '../styles/global.css'

interface Props {
  title: string
  langToggleLabel: string
  langToggleHref: string
}

const { title, langToggleLabel, langToggleHref } = Astro.props
---
<!doctype html>
<html lang={Astro.currentLocale ?? 'lt'}>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Holistic Humanism — a framework for living well" />
    <title>{title}</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  </head>
  <body>
    <header class="titlebar">
      <a href="/" class="titlebar__name">{title}</a>
      <a href={langToggleHref} class="titlebar__lang">{langToggleLabel}</a>
    </header>
    <main class="page">
      <slot />
    </main>
  </body>
</html>
```

- [ ] **Step 2: Create a minimal favicon**

```bash
cat > public/favicon.svg << 'EOF'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="14" fill="none" stroke="#8aaa80" stroke-width="2"/>
  <circle cx="16" cy="16" r="4" fill="#3a2010"/>
</svg>
EOF
```

- [ ] **Step 3: Commit**

```bash
git add src/layouts/Base.astro public/favicon.svg
git commit -m "feat: add Base layout with title bar and language toggle"
```

---

## Task 8: DiagramStage Component

**Files:**
- Create: `src/components/DiagramStage.astro`

- [ ] **Step 1: Create DiagramStage.astro**

This component renders both the build-mode view (one layer at a time) and the static final nested diagram (hidden until the `final-reveal` action fires).

```astro
---
// src/components/DiagramStage.astro
---

<div class="diagram-stage" id="diagram-stage">

  <!-- BUILD VIEW: one layer visible at a time, layers push off bottom -->
  <div class="diagram-build" id="diagram-build">
    <div class="diagram-layer diagram-layer--self"    data-layer="self"          aria-hidden="true">
      <div class="layer-body">
        <p class="layer-title">THE SELF</p>
        <div class="domain-chips" data-chips-for="self"></div>
      </div>
    </div>
    <div class="diagram-layer diagram-layer--bonds"   data-layer="relationships" aria-hidden="true">
      <div class="layer-body">
        <p class="layer-title">THE BONDS</p>
        <div class="domain-chips" data-chips-for="relationships"></div>
      </div>
    </div>
    <div class="diagram-layer diagram-layer--community" data-layer="community"  aria-hidden="true">
      <div class="layer-body">
        <p class="layer-title">THE COMMUNITY</p>
        <div class="domain-chips" data-chips-for="community"></div>
      </div>
    </div>
    <div class="diagram-layer diagram-layer--world"  data-layer="world"         aria-hidden="true">
      <div class="layer-body">
        <p class="layer-title">THE WORLD</p>
        <div class="domain-chips" data-chips-for="world"></div>
      </div>
    </div>
  </div>

  <!-- FINAL VIEW: static nested diagram, shown only at slide 32 -->
  <div class="diagram-final" id="diagram-final" aria-hidden="true">
    <div class="final-layer final-layer--world">
      <p class="final-layer__title">THE WORLD</p>
      <div class="final-layer__chips">
        <span>Nature</span><span>Economy</span><span>Governance</span>
        <span>Technology</span><span>History</span>
      </div>
      <div class="final-layer final-layer--community">
        <p class="final-layer__title">THE COMMUNITY</p>
        <div class="final-layer__chips">
          <span>Belonging</span><span>Culture</span>
          <span>Cooperation</span><span>Roles & Status</span>
        </div>
        <div class="final-layer final-layer--bonds">
          <p class="final-layer__title">THE BONDS</p>
          <div class="final-layer__chips">
            <span>Attachment</span><span>Communication</span>
            <span>Trust</span><span>Care</span><span>Conflict</span>
          </div>
          <div class="final-layer final-layer--self">
            <p class="final-layer__title">THE SELF</p>
            <div class="final-layer__chips">
              <span>Body</span><span>Heart</span><span>Mind</span>
              <span>Beliefs</span><span>Expression</span>
              <span>Values</span><span>Will</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

</div>

<style>
/* ─── Diagram Stage ─────────────────────────────── */
.diagram-stage {
  flex: 0 0 30vh;
  position: relative;
  overflow: hidden;
  border-top: 1px solid var(--color-border);
  background: var(--color-bg);
}

/* ─── Build View ────────────────────────────────── */
.diagram-build {
  position: absolute;
  inset: 0;
}

.diagram-layer {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem 2rem;
  transform: translateY(110%);   /* off-screen by default */
  transition: transform 500ms cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 4px 4px 0 0;
}

.diagram-layer.is-active   { transform: translateY(0); }
.diagram-layer.is-pushed   { transform: translateY(110%); transition: transform 500ms ease-in; }
.diagram-layer.is-complete { outline: 2px solid currentColor; outline-offset: -4px; }

/* Layer colour themes */
.diagram-layer--self      { background: var(--color-self-bg);      color: var(--color-self-chip-bg); }
.diagram-layer--bonds     { background: var(--color-bonds-bg);     color: var(--color-bonds-border); }
.diagram-layer--community { background: var(--color-community-bg); color: var(--color-community-border); }
.diagram-layer--world     { background: var(--color-world-bg);     color: var(--color-world-border); }

.layer-body { text-align: center; width: 100%; }

.layer-title {
  font-size: 0.65rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  margin-bottom: 0.6rem;
  opacity: 0.85;
}

/* Domain chips in build view */
.domain-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: center;
}

.domain-chip {
  padding: 3px 10px;
  border-radius: 3px;
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  opacity: 0;
  transform: scale(0.7);
  transition: opacity 400ms ease-out, transform 400ms ease-out;
}

.domain-chip.is-visible {
  opacity: 1;
  transform: scale(1);
}

/* Chip colours per layer */
.diagram-layer--self .domain-chip {
  background: var(--color-self-chip-bg);
  color: var(--color-self-chip-text);
}
.diagram-layer--bonds .domain-chip {
  background: var(--color-bonds-chip);
  color: #fff;
}
.diagram-layer--community .domain-chip {
  background: var(--color-community-chip);
  color: #fff;
}
.diagram-layer--world .domain-chip {
  background: var(--color-world-chip);
  color: #fff;
}

/* ─── Final View ────────────────────────────────── */
.diagram-final {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  pointer-events: none;
  transition: opacity 600ms ease-out;
  overflow: auto;
  padding: 1rem;
}

.diagram-final.is-visible {
  opacity: 1;
  pointer-events: auto;
}

.final-layer {
  padding: 12px 16px 10px;
  border-radius: 4px;
  width: 100%;
}

.final-layer--world     { background: var(--color-world-bg);     border: 2px solid var(--color-world-border); }
.final-layer--community { background: var(--color-community-bg); border: 2px solid var(--color-community-border); margin-top: 8px; }
.final-layer--bonds     { background: var(--color-bonds-bg);     border: 2px solid var(--color-bonds-border);     margin-top: 8px; }
.final-layer--self      { background: var(--color-self-bg);      border: 2px solid var(--color-self-border);      margin-top: 8px; }

.final-layer__title {
  font-size: 0.6rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  margin-bottom: 6px;
  text-align: center;
}
.final-layer--world     .final-layer__title { color: var(--color-world-border); }
.final-layer--community .final-layer__title { color: var(--color-community-border); }
.final-layer--bonds     .final-layer__title { color: var(--color-bonds-border); }
.final-layer--self      .final-layer__title { color: var(--color-self-chip-bg); }

.final-layer__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  justify-content: center;
  margin-bottom: 4px;
}

.final-layer__chips span {
  padding: 2px 9px;
  border-radius: 3px;
  font-size: 0.7rem;
}
.final-layer--world     .final-layer__chips span { background: var(--color-world-chip);     color: #fff; }
.final-layer--community .final-layer__chips span { background: var(--color-community-chip); color: #fff; }
.final-layer--bonds     .final-layer__chips span { background: var(--color-bonds-chip);     color: #fff; }
.final-layer--self      .final-layer__chips span { background: var(--color-self-chip-bg);   color: var(--color-self-chip-text); }
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/DiagramStage.astro
git commit -m "feat: add DiagramStage component with build view and final nested view"
```

---

## Task 9: NavControls Component

**Files:**
- Create: `src/components/NavControls.astro`

- [ ] **Step 1: Create NavControls.astro**

```astro
---
// src/components/NavControls.astro
interface Props {
  totalSlides: number
}
const { totalSlides } = Astro.props
---

<nav class="nav-controls" id="nav-controls" aria-label="Slide navigation">
  <button class="nav-arrow nav-arrow--up" id="nav-up" aria-label="Previous slide">
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="3,12 9,6 15,12"/>
    </svg>
  </button>

  <div class="nav-dots" id="nav-dots" role="list">
    {Array.from({ length: totalSlides }).map((_, i) => (
      <button
        class="nav-dot"
        data-index={i}
        aria-label={`Go to slide ${i + 1}`}
        role="listitem"
      />
    ))}
  </div>

  <button class="nav-arrow nav-arrow--down" id="nav-down" aria-label="Next slide">
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="3,6 9,12 15,6"/>
    </svg>
  </button>
</nav>

<style>
.nav-controls {
  position: fixed;
  right: 1.5rem;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  z-index: 50;
}

.nav-arrow {
  background: none;
  border: 1px solid var(--color-border);
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-ink-soft);
  cursor: pointer;
  transition: color 150ms, border-color 150ms, background 150ms;
}

.nav-arrow:hover {
  color: var(--color-ink);
  border-color: var(--color-ink-soft);
  background: rgba(0,0,0,0.04);
}

.nav-dots {
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-height: 60vh;
  overflow: hidden;
}

.nav-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: none;
  background: var(--color-border);
  cursor: pointer;
  transition: background 200ms, transform 200ms;
  padding: 0;
}

.nav-dot.is-active {
  background: var(--color-ink-soft);
  transform: scale(1.3);
}

.nav-dot:hover:not(.is-active) {
  background: var(--color-ink-faint);
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/NavControls.astro
git commit -m "feat: add NavControls component with arrows and slide dots"
```

---

## Task 10: Slide Animation Engine

**Files:**
- Create: `src/lib/slide-engine.ts`

- [ ] **Step 1: Create the animation engine**

```typescript
// src/lib/slide-engine.ts
import type { Slide, DiagramLayer } from '../i18n/types'
import { DiagramState } from './diagram-state'

const TRANSITION_MS = 300
const CHIP_DELAY_MS = 380
const LAYER_EXIT_MS = 500
const FINAL_REVEAL_MS = 600
const DEBOUNCE_MS = 420

export function initSlideEngine(slides: Slide[]): void {
  let currentIndex = 0
  let isTransitioning = false
  const diagramState = new DiagramState()

  // ─── DOM references ────────────────────────────────────
  const slideEls = Array.from(document.querySelectorAll<HTMLElement>('.slide'))
  const dotEls   = Array.from(document.querySelectorAll<HTMLElement>('.nav-dot'))
  const slideArea = document.getElementById('slide-area')!
  const diagramBuild = document.getElementById('diagram-build')!
  const diagramFinal = document.getElementById('diagram-final')!

  function getLayerEl(layer: DiagramLayer): HTMLElement {
    return diagramBuild.querySelector<HTMLElement>(`[data-layer="${layer}"]`)!
  }
  function getChipsEl(layer: DiagramLayer): HTMLElement {
    return diagramBuild.querySelector<HTMLElement>(`[data-chips-for="${layer}"]`)!
  }

  // ─── Slide transitions ─────────────────────────────────
  function activateSlide(index: number, direction: 'forward' | 'backward'): void {
    const prev = slideEls[currentIndex]
    const next = slideEls[index]

    const exitClass  = direction === 'forward' ? 'slide--exit-up'   : 'slide--exit-down'
    const enterClass = direction === 'forward' ? 'slide--enter-up'  : 'slide--enter-down'

    prev.classList.add(exitClass)
    next.classList.add(enterClass)
    next.classList.add('slide--active')

    requestAnimationFrame(() => {
      next.classList.remove(enterClass)
    })

    setTimeout(() => {
      prev.classList.remove('slide--active', exitClass)
    }, TRANSITION_MS)
  }

  function updateDots(index: number): void {
    dotEls.forEach((dot, i) => dot.classList.toggle('is-active', i === index))
  }

  // ─── Diagram actions ───────────────────────────────────
  function applyDiagramAction(index: number, instant: boolean): void {
    const action = slides[index]?.diagramAction
    if (!action) return

    if (action.type === 'add-platform') {
      const layerEl = getLayerEl(action.layer)
      if (instant) {
        layerEl.classList.add('is-active')
      } else {
        setTimeout(() => layerEl.classList.add('is-active'), CHIP_DELAY_MS)
      }
    }

    if (action.type === 'add-domain') {
      diagramState.addDomain(action.layer, action.domain)
      if (instant) {
        renderChipsInstant(action.layer)
      } else {
        setTimeout(() => addChipAnimated(action.layer, action.domain), CHIP_DELAY_MS)
      }
    }

    if (action.type === 'complete-layer') {
      diagramState.completeLayer(action.layer)
      if (instant) {
        exitLayerInstant(action.layer)
      } else {
        completeAndExitLayer(action.layer)
      }
    }

    if (action.type === 'final-reveal') {
      if (instant) {
        triggerFinalRevealInstant()
      } else {
        setTimeout(() => triggerFinalReveal(), CHIP_DELAY_MS)
      }
    }
  }

  function addChipAnimated(layer: DiagramLayer, domain: string): void {
    const chipsEl = getChipsEl(layer)
    const chip = document.createElement('span')
    chip.className = 'domain-chip'
    chip.textContent = domain
    chipsEl.appendChild(chip)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => chip.classList.add('is-visible'))
    })
  }

  function renderChipsInstant(layer: DiagramLayer): void {
    const chipsEl = getChipsEl(layer)
    chipsEl.innerHTML = ''
    diagramState.getLayer(layer).domains.forEach(domain => {
      const chip = document.createElement('span')
      chip.className = 'domain-chip is-visible'
      chip.textContent = domain
      chipsEl.appendChild(chip)
    })
  }

  function exitLayerInstant(layer: DiagramLayer): void {
    const layerEl = getLayerEl(layer)
    layerEl.classList.add('is-complete', 'is-pushed')
    layerEl.classList.remove('is-active')
    diagramState.pushLayer(layer)
  }

  function completeAndExitLayer(layer: DiagramLayer): void {
    const layerEl = getLayerEl(layer)
    setTimeout(() => {
      layerEl.classList.add('is-complete')
      setTimeout(() => {
        layerEl.classList.add('is-pushed')
        layerEl.classList.remove('is-active')
        diagramState.pushLayer(layer)
      }, 450)
    }, CHIP_DELAY_MS)
  }

  function triggerFinalReveal(): void {
    // Fade out slide area
    slideArea.style.transition = `opacity 400ms ease-out`
    slideArea.style.opacity = '0'

    setTimeout(() => {
      slideArea.style.display = 'none'
      // Expand diagram stage to full height
      const stage = document.getElementById('diagram-stage')!
      stage.style.transition = `flex 400ms ease-out`
      stage.style.flex = '1 1 auto'

      // Reset all build layers (hide them)
      const allLayers = diagramBuild.querySelectorAll<HTMLElement>('.diagram-layer')
      allLayers.forEach(el => {
        el.classList.remove('is-active', 'is-complete', 'is-pushed')
      })
      diagramBuild.style.display = 'none'

      // Show final nested diagram with staggered animation
      diagramFinal.classList.add('is-visible')
      diagramFinal.removeAttribute('aria-hidden')

      const finalLayers = Array.from(
        diagramFinal.querySelectorAll<HTMLElement>('.final-layer')
      )
      finalLayers.forEach((el, i) => {
        el.style.opacity = '0'
        el.style.transform = 'translateY(30px)'
        el.style.transition = `opacity ${FINAL_REVEAL_MS}ms ease-out ${i * 100}ms, transform ${FINAL_REVEAL_MS}ms ease-out ${i * 100}ms`
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            el.style.opacity = '1'
            el.style.transform = 'translateY(0)'
          })
        })
      })
    }, 420)
  }

  function triggerFinalRevealInstant(): void {
    slideArea.style.display = 'none'
    const stage = document.getElementById('diagram-stage')!
    stage.style.flex = '1 1 auto'
    diagramBuild.style.display = 'none'
    diagramFinal.classList.add('is-visible')
    diagramFinal.removeAttribute('aria-hidden')
    const finalLayers = diagramFinal.querySelectorAll<HTMLElement>('.final-layer')
    finalLayers.forEach(el => {
      el.style.opacity = '1'
      el.style.transform = 'translateY(0)'
    })
  }

  // ─── Navigation ────────────────────────────────────────
  function goTo(targetIndex: number, instant = false): void {
    if (isTransitioning && !instant) return
    if (targetIndex < 0 || targetIndex >= slides.length) return
    if (targetIndex === currentIndex && !instant) return

    const direction = targetIndex > currentIndex ? 'forward' : 'backward'

    if (!instant) {
      isTransitioning = true
      activateSlide(targetIndex, direction)
      applyDiagramAction(targetIndex, false)
      setTimeout(() => { isTransitioning = false }, DEBOUNCE_MS)
    } else {
      // instant jump: rebuild diagram state then apply without animation
      diagramState.restoreToIndex(slides, targetIndex)

      // Reset all build-view DOM
      diagramBuild.querySelectorAll<HTMLElement>('.diagram-layer').forEach(el => {
        el.classList.remove('is-active', 'is-complete', 'is-pushed')
      })
      diagramBuild.querySelectorAll<HTMLElement>('.domain-chips').forEach(el => {
        el.innerHTML = ''
      })

      // Re-apply all diagram actions up to target instantly
      for (let i = 0; i <= targetIndex; i++) {
        applyDiagramAction(i, true)
      }

      slideEls.forEach((el, i) => {
        el.classList.toggle('slide--active', i === targetIndex)
        el.classList.remove('slide--exit-up', 'slide--exit-down', 'slide--enter-up', 'slide--enter-down')
      })
    }

    updateDots(targetIndex)
    currentIndex = targetIndex
  }

  function advance(): void { goTo(currentIndex + 1) }
  function retreat(): void { goTo(currentIndex - 1) }

  // ─── Event listeners ───────────────────────────────────
  let wheelCooldown = false
  window.addEventListener('wheel', (e) => {
    if (wheelCooldown) return
    wheelCooldown = true
    setTimeout(() => { wheelCooldown = false }, DEBOUNCE_MS)
    if (e.deltaY > 0) advance()
    else retreat()
  }, { passive: true })

  document.getElementById('nav-down')?.addEventListener('click', advance)
  document.getElementById('nav-up')?.addEventListener('click', retreat)

  document.getElementById('nav-dots')?.addEventListener('click', (e) => {
    const dot = (e.target as HTMLElement).closest<HTMLElement>('.nav-dot')
    if (!dot) return
    const index = parseInt(dot.dataset.index ?? '0', 10)
    goTo(index, true)
  })

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); advance() }
    if (e.key === 'ArrowUp'   || e.key === 'PageUp'  ) { e.preventDefault(); retreat() }
  })

  // ─── Init ──────────────────────────────────────────────
  goTo(0, true)
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx astro check
```

Expected: `No errors`.

- [ ] **Step 3: Commit**

```bash
git add src/lib/slide-engine.ts
git commit -m "feat: add slide animation engine with transitions, diagram build, and navigation"
```

---

## Task 11: Slideshow Component

**Files:**
- Create: `src/components/Slideshow.astro`

- [ ] **Step 1: Create Slideshow.astro**

```astro
---
// src/components/Slideshow.astro
import NavControls from './NavControls.astro'
import DiagramStage from './DiagramStage.astro'
import type { Slide, UiStrings } from '../i18n/types'

interface Props {
  slides: Slide[]
  ui: UiStrings
}

const { slides, ui } = Astro.props
---

<div class="slideshow">

  <!-- Slide area: 70vh -->
  <div class="slide-area" id="slide-area">
    {slides.map((slide, i) => (
      <article
        class={`slide slide--${slide.type}`}
        data-index={i}
        id={`slide-${slide.id}`}
        aria-hidden={i !== 0}
      >
        {slide.type === 'part' && (
          <p class="slide__part-label">{slide.title}</p>
        )}
        <h2 class="slide__title">{slide.title}</h2>
        {slide.subtitle && (
          <p class="slide__subtitle">{slide.subtitle}</p>
        )}
        {slide.body && (
          <p class="slide__body" set:html={slide.body} />
        )}
      </article>
    ))}

    <p class="scroll-hint" id="scroll-hint">{ui.scrollHint} ↓</p>
  </div>

  <DiagramStage />
  <NavControls totalSlides={slides.length} />
</div>

<!-- Pass slide data to the engine -->
<script define:vars={{ slides }}>
  import { initSlideEngine } from '../lib/slide-engine'
  initSlideEngine(slides)
</script>

<style>
/* ─── Slideshow container ────────────────────────── */
.slideshow {
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* ─── Slide area ─────────────────────────────────── */
.slide-area {
  flex: 0 0 70vh;
  position: relative;
  overflow: hidden;
}

/* ─── Individual slide ───────────────────────────── */
.slide {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 3rem 4rem 3rem 3rem; /* right padding for nav controls */
  opacity: 0;
  transform: translateY(0);
  pointer-events: none;
  transition:
    opacity var(--slide-transition, 300ms) ease-out,
    transform var(--slide-transition, 300ms) ease-out;
}

.slide--active {
  opacity: 1;
  pointer-events: auto;
}

.slide--exit-up   { opacity: 0; transform: translateY(-40px); }
.slide--exit-down { opacity: 0; transform: translateY( 40px); }

.slide--enter-up   { opacity: 0; transform: translateY( 40px); }
.slide--enter-down { opacity: 0; transform: translateY(-40px); }

/* ─── Slide content typography ───────────────────── */
.slide__part-label {
  font-size: 0.7rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--color-ink-faint);
  margin-bottom: 0.5rem;
}

.slide__title {
  font-size: clamp(1.6rem, 3vw, 2.6rem);
  font-weight: 400;
  line-height: 1.25;
  color: var(--color-ink);
  margin-bottom: 0.75rem;
}

.slide--intro .slide__title,
.slide--reveal .slide__title {
  font-size: clamp(1.8rem, 3.5vw, 3rem);
}

.slide--capstone .slide__title {
  font-style: italic;
}

.slide__subtitle {
  font-size: 1rem;
  color: var(--color-ink-soft);
  font-style: italic;
  margin-bottom: 1rem;
}

.slide__body {
  font-size: 1.05rem;
  line-height: 1.75;
  color: var(--color-ink-soft);
  max-width: 52ch;
}

/* ─── Scroll hint ────────────────────────────────── */
.scroll-hint {
  position: absolute;
  bottom: 1.2rem;
  left: 3rem;
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  color: var(--color-ink-faint);
  transition: opacity 600ms ease;
}
</style>
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Slideshow.astro
git commit -m "feat: add Slideshow component wiring slides, diagram, and nav controls"
```

---

## Task 12: Pages

**Files:**
- Create: `src/pages/index.astro`
- Create: `src/pages/en/index.astro`
- Delete: default Astro index page if present

- [ ] **Step 1: Create the Lithuanian homepage**

```astro
---
// src/pages/index.astro
import Base from '../layouts/Base.astro'
import Slideshow from '../components/Slideshow.astro'
import { slides, ui } from '../i18n/lt'
---
<Base title={ui.siteTitle} langToggleLabel={ui.langToggleLabel} langToggleHref={ui.langToggleHref}>
  <Slideshow slides={slides} ui={ui} />
</Base>
```

- [ ] **Step 2: Create the English homepage**

```bash
mkdir -p src/pages/en
```

```astro
---
// src/pages/en/index.astro
import Base from '../../layouts/Base.astro'
import Slideshow from '../../components/Slideshow.astro'
import { slides, ui } from '../../i18n/en'
---
<Base title={ui.siteTitle} langToggleLabel={ui.langToggleLabel} langToggleHref={ui.langToggleHref}>
  <Slideshow slides={slides} ui={ui} />
</Base>
```

- [ ] **Step 3: Remove the default Astro index page if it exists**

```bash
ls src/pages/
# If there is a pre-existing index.astro that differs, it is overwritten by step 1.
# If there is an index.html in /public, delete it:
rm -f public/index.html
```

- [ ] **Step 4: Build and verify**

```bash
npm run build
```

Expected: `dist/` created, `dist/index.html` and `dist/en/index.html` both exist, no TypeScript errors.

- [ ] **Step 5: Preview locally**

```bash
npm run preview
```

Open `http://localhost:4321/` — Lithuanian page loads. Open `http://localhost:4321/en/` — English page loads. Language toggle link switches between them.

- [ ] **Step 6: Commit**

```bash
git add src/pages/index.astro src/pages/en/index.astro
git commit -m "feat: add Lithuanian and English homepage pages"
```

---

## Task 13: GitHub Pages Deployment

**Files:**
- Create: `.github/workflows/deploy.yml`
- Create: `public/CNAME`

- [ ] **Step 1: Create public/CNAME**

```
holistinishumanizmas.org
```

- [ ] **Step 2: Create the GitHub Actions workflow**

```yaml
# .github/workflows/deploy.yml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - run: npm ci
      - run: npm run build

      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/deploy-pages@v4
        id: deployment
```

- [ ] **Step 3: Enable GitHub Pages in the repo settings**

In the GitHub repository settings:
1. Go to **Settings → Pages**
2. Under **Source**, select **GitHub Actions**
3. Save

- [ ] **Step 4: Commit and push**

```bash
git add .github/workflows/deploy.yml public/CNAME
git commit -m "feat: add GitHub Actions deploy workflow and CNAME"
git push origin main
```

- [ ] **Step 5: Verify deployment**

In GitHub → **Actions** tab: the `Deploy to GitHub Pages` workflow should run and succeed.

Open `https://holistinishumanizmas.org` — site loads. Open `https://holistinishumanizmas.org/en/` — English version loads.

---

## Task 14: Smoke Test Checklist

Run `npm run dev` and verify all of the following manually in the browser at `http://localhost:4321/`:

- [ ] Title bar shows site name and language toggle
- [ ] First slide (What is Humanism?) is visible on load
- [ ] Scrolling down advances to the next slide with animation
- [ ] Scrolling up retreats to the previous slide
- [ ] Arrow buttons (▲ ▼) advance and retreat slides
- [ ] Active dot changes as slides change
- [ ] Clicking a dot jumps to that slide instantly
- [ ] When slide 3 (Part I: The Self) is reached, the SELF layer appears in the diagram area
- [ ] Each chapter slide (4–10) adds a domain chip to the SELF layer
- [ ] Slide 11 (capstone) causes the SELF layer to border and exit down
- [ ] Slide 12 (Part II) causes the RELATIONSHIPS layer to appear
- [ ] Slides 13–17 add chips to RELATIONSHIPS
- [ ] Slide 18 causes RELATIONSHIPS to exit
- [ ] Same pattern repeats for COMMUNITY (slides 19–24) and WORLD (slides 25–31)
- [ ] Slide 32 (final reveal): slide area fades out, diagram expands, nested diagram fades in
- [ ] `/en/` URL shows English content
- [ ] Language toggle switches between `/` and `/en/`
- [ ] `npm run test` passes (8 DiagramState unit tests)

```bash
git add -A
git commit -m "chore: final smoke test passed"
```

---

## Self-Review Notes

**Spec coverage check:**
- ✅ Scholarly/minimal visual design — Task 6 (CSS custom properties, EB Garamond)
- ✅ Sage & Amber diagram colours — Tasks 6 and 8
- ✅ 32 slides, correct sequence and diagram actions — Tasks 4 and 5
- ✅ Slide area 70%, diagram stage 30% — Tasks 8 and 11
- ✅ Scroll, arrow, and dot navigation — Tasks 9 and 10
- ✅ 400ms debounce — Task 10 (`DEBOUNCE_MS`)
- ✅ Layer exits off-screen, DOM preserved — Task 10 (`completeAndExitLayer`)
- ✅ Final reveal: slide area fades, stage expands, nested diagram animates — Task 10 (`triggerFinalReveal`)
- ✅ Dot click = instant state restore without animation replay — Task 10 (`goTo(index, true)`)
- ✅ Lithuanian `/`, English `/en/` — Tasks 5 and 12
- ✅ GitHub Pages deployment — Task 13
- ✅ Unit tests for DiagramState — Task 3

**Type consistency check:**
- `DiagramLayer` used consistently: `'self' | 'relationships' | 'community' | 'world'`
- `data-layer` and `data-chips-for` attributes in DiagramStage match the values used in slide-engine
- `goTo()` used in both navigation handlers and dot handler — consistent signature
- `restoreToIndex()` defined in Task 3 and called in Task 10 — consistent
