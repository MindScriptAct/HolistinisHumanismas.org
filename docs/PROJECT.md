# Project Overview

Interactive philosophy slideshow. Slides progress through a narrative while animating a diagram of 4 concentric layers (self → relationships → community → world).

Two languages: Lithuanian (default, at `/`) and English (at `/en/`).

## Technologies

| Technology | Version | Purpose |
| :--------- | :------ | :------ |
| [Astro](https://astro.build) | 6.x | Static site framework, routing, i18n |
| TypeScript | 5.x | Type safety across components and data |
| EB Garamond | — | Serif font via @fontsource |
| Vitest | 4.x | Unit testing |

## Key Files

```
src/
├── pages/
│   ├── index.astro          # Lithuanian homepage (route: /)
│   └── en/index.astro       # English homepage (route: /en/)
│
├── components/
│   ├── Slideshow.astro      # Main container — loads slide data, wires up engine
│   ├── DiagramStage.astro   # Concentric-layer diagram, animates as slides progress
│   └── NavControls.astro    # Right-side dots + arrow buttons for navigation
│
├── layouts/
│   └── Base.astro           # HTML shell — titlebar, language toggle, global styles
│
├── i18n/
│   ├── types.ts             # Shared TypeScript interfaces (Slide, DiagramLayer, etc.)
│   ├── lt.ts                # Lithuanian content — all slide text + UI strings
│   └── en.ts                # English content — mirrors lt.ts structure
│
├── lib/
│   ├── slide-engine.ts      # Client-side JS — navigation, keyboard, diagram animation
│   └── diagram-state.ts     # State machine for diagram layer visibility
│
├── styles/
│   └── global.css           # CSS variables, typography, layout, layer colours
│
└── tests/
    └── diagram-state.test.ts  # Unit tests for diagram state logic

public/
├── CNAME                    # Production domain: holistinishumanizmas.org
├── favicon.svg
└── favicon.ico
```

## Architecture Notes

- **Content lives in `i18n/`** — adding a new slide means editing `lt.ts` and `en.ts`.
- **The diagram is data-driven** — each slide can carry a `diagramAction` that triggers the engine to reveal layers or add domain chips.
- **No client-side framework** — Astro ships zero JS by default; `slide-engine.ts` is the only client script, loaded as a module.
