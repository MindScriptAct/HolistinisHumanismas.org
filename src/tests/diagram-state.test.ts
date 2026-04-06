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

  it('restoreToIndex includes target slide and excludes slides after it', () => {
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
