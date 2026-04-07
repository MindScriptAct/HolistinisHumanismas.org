// src/lib/slide-engine.ts
import type { Slide, DiagramLayer } from '../i18n/types'
import { DiagramState } from './diagram-state'

const TRANSITION_MS  = 300
const CHIP_DELAY_MS  = 380
const DEBOUNCE_MS    = 420

export function initSlideEngine(slides: Slide[]): void {
  let currentIndex = 0
  let isTransitioning = false
  const diagramState = new DiagramState()

  // ─── DOM references ────────────────────────────────────
  const slideEls     = Array.from(document.querySelectorAll<HTMLElement>('.slide'))
  const dotEls       = Array.from(document.querySelectorAll<HTMLElement>('.nav-dot'))
  const slideArea    = document.getElementById('slide-area')!
  const diagramFinal = document.getElementById('diagram-final')!

  function getLayerEl(layer: DiagramLayer): HTMLElement {
    return diagramFinal.querySelector<HTMLElement>(`[data-layer="${layer}"]`)!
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

  // ─── Diagram actions ───────────────────────────────────
  function applyDiagramAction(index: number, instant: boolean): void {
    const action = slides[index]?.diagramAction
    if (!action) return

    if (action.type === 'add-platform') {
      const layerEl = getLayerEl(action.layer)
      if (instant) {
        layerEl.classList.add('is-revealed')
      } else {
        setTimeout(() => layerEl.classList.add('is-revealed'), CHIP_DELAY_MS)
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
    slideArea.style.transition = `opacity 400ms ease-out`
    slideArea.style.opacity = '0'

    setTimeout(() => {
      slideArea.style.display = 'none'
      const stage = document.getElementById('diagram-stage')!
      stage.style.transition = `flex 400ms ease-out`
      stage.style.flex = '1 1 auto'

      // Reveal everything not yet shown
      diagramFinal.querySelectorAll<HTMLElement>('.final-layer').forEach(el => el.classList.add('is-revealed'))
      diagramFinal.querySelectorAll<HTMLElement>('.final-layer__chips span').forEach(el => el.classList.add('is-visible'))
      diagramFinal.classList.add('is-final')
      diagramFinal.removeAttribute('aria-hidden')
    }, 420)
  }

  function triggerFinalRevealInstant(): void {
    slideArea.style.display = 'none'
    const stage = document.getElementById('diagram-stage')!
    stage.style.flex = '1 1 auto'
    diagramFinal.querySelectorAll<HTMLElement>('.final-layer').forEach(el => el.classList.add('is-revealed'))
    diagramFinal.querySelectorAll<HTMLElement>('.final-layer__chips span').forEach(el => el.classList.add('is-visible'))
    diagramFinal.classList.add('is-final')
    diagramFinal.removeAttribute('aria-hidden')
  }

  // ─── Diagram DOM restore ───────────────────────────────
  // Resets all diagram state then replays actions 0..targetIndex instantly.
  // Used for backward navigation and dot-click instant jumps.
  function restoreDiagramDOM(targetIndex: number): void {
    const stage = document.getElementById('diagram-stage')!
    // Reset final-reveal state
    slideArea.style.display = ''
    slideArea.style.opacity = ''
    slideArea.style.transition = ''
    stage.style.flex = ''
    stage.style.transition = ''
    diagramFinal.classList.remove('is-final')
    diagramFinal.setAttribute('aria-hidden', 'true')
    // Reset all layers and chips
    diagramFinal.querySelectorAll<HTMLElement>('.final-layer').forEach(el => el.classList.remove('is-revealed'))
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
