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
