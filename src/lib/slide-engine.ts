// src/lib/slide-engine.ts
import type { Slide, DiagramLayer } from '../i18n/types'
import { DiagramState } from './diagram-state'

const TRANSITION_MS  = 300
const CHIP_DELAY_MS  = 380
const DEBOUNCE_MS    = 420

export function initSlideEngine(slides: Slide[]): void {
  let currentIndex = 0
  let isTransitioning = false
  let currentDiagramOffset = 0   // current translateY on diagram-final, in px
  const diagramState = new DiagramState()

  // ─── DOM references ────────────────────────────────────
  const slideEls     = Array.from(document.querySelectorAll<HTMLElement>('.slide'))
  const dotEls       = Array.from(document.querySelectorAll<HTMLElement>('.nav-dot'))
  const slideArea    = document.getElementById('slide-area')!
  const stageEl      = document.getElementById('diagram-stage')!
  const diagramFinal = document.getElementById('diagram-final')!

  function getLayerEl(layer: DiagramLayer): HTMLElement {
    return diagramFinal.querySelector<HTMLElement>(`[data-layer="${layer}"]`)!
  }

  // ─── Stage height management ───────────────────────
  // Layers render from the bottom of diagram-final (align-items: flex-end).
  // With translateY(Y) applied, the outer layer's top edge sits at:
  //   stage_height - padding_bottom(8px) - outer.offsetHeight + Y
  // Setting stage_height = outer.offsetHeight - Y + STAGE_PAD_PX keeps the
  // outer layer's full header in view with STAGE_PAD_PX pixels of breathing room.
  const STAGE_PAD_PX = 20   // 12px above outer layer top + 8px diagram-final padding-bottom

  // Outermost-first ordering: the first revealed layer in this list is the one
  // whose full header is currently visible (inner layers are pushed below).
  const LAYER_ORDER: DiagramLayer[] = ['world', 'community', 'relationships', 'self']

  function getOutermostRevealedLayer(): HTMLElement | null {
    for (const layer of LAYER_ORDER) {
      const el = getLayerEl(layer)
      if (el.classList.contains('is-revealed')) return el
    }
    return null
  }

  function updateStageHeight(animate: boolean): void {
    const outer = getOutermostRevealedLayer()
    stageEl.style.transition = animate ? 'height 300ms ease-out' : 'none'
    if (!outer) {
      stageEl.style.height = '0px'
      return
    }
    const visible = outer.offsetHeight - currentDiagramOffset + STAGE_PAD_PX
    stageEl.style.height = Math.max(visible, 0) + 'px'
  }

  // ─── Diagram vertical offset ───────────────────────
  // Translates the whole diagram container down so inner layers slide below the
  // stage's overflow:hidden boundary, revealing only the new outer layer header.
  const LAYER_MARGIN_TOP_PX = 12  // matches margin-top on .final-layer--X.is-revealed in CSS

  // Each outer layer hides its direct inner sibling (and everything inside it).
  const INNER_LAYER: Partial<Record<DiagramLayer, DiagramLayer>> = {
    relationships: 'self',
    community:     'relationships',
    world:         'community',
  }

  function setDiagramOffset(px: number, animate: boolean): void {
    currentDiagramOffset = px
    diagramFinal.style.transition = animate ? 'transform 300ms ease-out' : 'none'
    diagramFinal.style.transform = px > 0 ? `translateY(${px}px)` : ''
  }

  function computeSlideOffset(layer: DiagramLayer): number {
    const inner = INNER_LAYER[layer]
    if (!inner) return 0
    return getLayerEl(inner).offsetHeight + LAYER_MARGIN_TOP_PX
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
    dotEls.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === index)
      dot.classList.toggle('is-visited', i < index)
    })
  }

  function updateEdgeControls(index: number): void {
    const isLast = index === slides.length - 1
    const navDown   = document.getElementById('nav-down')
    const scrollHint = document.getElementById('scroll-hint')
    if (navDown)    navDown.style.opacity = isLast ? '0' : ''
    if (navDown)    navDown.style.pointerEvents = isLast ? 'none' : ''
    if (scrollHint) scrollHint.style.opacity = isLast ? '0' : ''
  }

  // ─── Diagram actions ───────────────────────────────────
  function applyDiagramAction(index: number, instant: boolean): void {
    const action = slides[index]?.diagramAction
    if (!action) return

    if (action.type === 'add-platform') {
      const layerEl = getLayerEl(action.layer)
      const hasInner = !!INNER_LAYER[action.layer]
      if (instant) {
        layerEl.classList.add('is-revealed')
        if (hasInner) setDiagramOffset(computeSlideOffset(action.layer), false)
        updateStageHeight(false)
      } else {
        // 1. Reveal the new layer (100ms); stage grows to fit full layer height
        setTimeout(() => {
          layerEl.classList.add('is-revealed')
          updateStageHeight(true)
        }, 100)
        // 2. Pause 200ms after reveal, then slide inner layers out (300ms CSS transition);
        //    stage shrinks simultaneously to show only the outer layer header
        if (hasInner) {
          setTimeout(() => {
            setDiagramOffset(computeSlideOffset(action.layer), true)
            updateStageHeight(true)
          }, 300)
        }
      }
    }

    if (action.type === 'add-domain') {
      diagramState.addDomain(action.layer, action.domain)
      if (instant) {
        renderChipsInstant(action.layer)
      } else {
        setTimeout(() => showChipAnimated(action.layer, action.domain), CHIP_DELAY_MS)
      }
    }

    if (action.type === 'complete-layer') {
      // Unified diagram: layer stays visible when completed — next layer is revealed on top
      diagramState.completeLayer(action.layer)
      diagramState.pushLayer(action.layer)
      getLayerEl(action.layer).classList.add('is-complete')
    }

    if (action.type === 'final-reveal') {
      if (instant) {
        triggerFinalRevealInstant()
      } else {
        setTimeout(() => triggerFinalReveal(), CHIP_DELAY_MS)
      }
    }
  }

  function showChipAnimated(layer: DiagramLayer, domain: string): void {
    const chip = getLayerEl(layer).querySelector<HTMLElement>(`[data-domain="${domain}"]`)
    if (chip) chip.classList.add('is-visible')
  }

  function renderChipsInstant(layer: DiagramLayer): void {
    diagramState.getLayer(layer).domains.forEach(domain => {
      const chip = getLayerEl(layer).querySelector<HTMLElement>(`[data-domain="${domain}"]`)
      if (chip) chip.classList.add('is-visible')
    })
  }

  function triggerFinalReveal(): void {
    const stage = document.getElementById('diagram-stage')!
    const revealSlideEl = document.getElementById('slide-final-reveal')

    // Reveal all layers and chips
    diagramFinal.querySelectorAll<HTMLElement>('.final-layer').forEach(el => el.classList.add('is-revealed', 'is-complete'))
    diagramFinal.querySelectorAll<HTMLElement>('.final-layer__chips span').forEach(el => el.classList.add('is-visible'))
    diagramFinal.classList.add('is-final')
    diagramFinal.removeAttribute('aria-hidden')

    // Shrink the title to half-size — CSS transition on .is-minimized handles the animation
    revealSlideEl?.classList.add('is-minimized')

    // Slide area collapses to a title-strip row (not to 0 — the title stays visible).
    // Stage clears its JS-set explicit height and switches to flex: 1 1 auto so
    // it fills whatever space the slide area frees — the collapse drives the expansion.
    stage.style.flex = '1 1 auto'
    stage.style.height = ''     // release explicit height; flex takes over
    slideArea.style.transition = 'flex 400ms ease-out'
    slideArea.style.flex = '0 0 5rem'

    // Diagram content clears its translateY offset simultaneously — it was
    // pushed below center, so animating to 0 makes it rise naturally to center.
    diagramFinal.style.transition = 'transform 400ms ease-out'
    diagramFinal.style.transform = ''
  }

  function triggerFinalRevealInstant(): void {
    const stage = document.getElementById('diagram-stage')!
    const revealSlideEl = document.getElementById('slide-final-reveal')
    revealSlideEl?.classList.add('is-minimized')
    slideArea.style.flex = '0 0 5rem'
    stage.style.flex = '1 1 auto'
    stage.style.height = ''     // release explicit height; flex takes over
    diagramFinal.querySelectorAll<HTMLElement>('.final-layer').forEach(el => el.classList.add('is-revealed', 'is-complete'))
    diagramFinal.querySelectorAll<HTMLElement>('.final-layer__chips span').forEach(el => el.classList.add('is-visible'))
    diagramFinal.classList.add('is-final')
    diagramFinal.removeAttribute('aria-hidden')
    setDiagramOffset(0, false)  // clear any layer-slide offset, no animation
  }

  // ─── Diagram DOM restore ───────────────────────────────
  // Resets all diagram state then replays actions 0..targetIndex instantly.
  // Used for backward navigation and dot-click instant jumps.
  function restoreDiagramDOM(targetIndex: number): void {
    const stage = document.getElementById('diagram-stage')!
    // Reset final-reveal state
    slideEls.forEach(el => el.classList.remove('is-minimized'))
    slideArea.style.display = ''
    slideArea.style.opacity = ''
    slideArea.style.flex = ''
    slideArea.style.transition = ''
    stage.style.flex = ''
    stage.style.height = ''     // cleared; replay loop will set the correct height
    stage.style.transition = ''
    diagramFinal.classList.remove('is-final')
    diagramFinal.setAttribute('aria-hidden', 'true')
    // Reset diagram offset and all layers/chips
    setDiagramOffset(0, false)
    diagramFinal.querySelectorAll<HTMLElement>('.final-layer').forEach(el => el.classList.remove('is-revealed', 'is-complete'))
    diagramFinal.querySelectorAll<HTMLElement>('.final-layer__chips span').forEach(el => el.classList.remove('is-visible'))
    // Rebuild state and replay actions
    diagramState.reset()
    for (let i = 0; i <= targetIndex; i++) {
      applyDiagramAction(i, true)
    }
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
      if (direction === 'forward') {
        applyDiagramAction(targetIndex, false)
      } else {
        restoreDiagramDOM(targetIndex)
      }
      setTimeout(() => { isTransitioning = false }, DEBOUNCE_MS)
    } else {
      restoreDiagramDOM(targetIndex)
      slideEls.forEach((el, i) => {
        el.classList.toggle('slide--active', i === targetIndex)
        el.classList.remove('slide--exit-up', 'slide--exit-down', 'slide--enter-up', 'slide--enter-down')
      })
    }

    updateDots(targetIndex)
    updateEdgeControls(targetIndex)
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
  // Mark part-title slides and the final slide with a visible inner pip
  slides.forEach((slide, i) => {
    if (slide.type === 'part' || i === slides.length - 1) {
      dotEls[i]?.classList.add('is-landmark')
    }
  })

  goTo(0, true)
}
