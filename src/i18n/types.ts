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
  layers: Record<DiagramLayer, string>
  layerRoots: Record<DiagramLayer, string>
}
