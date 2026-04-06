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

  // ─── Diagram DOM restore ───────────────────────────────
  // Resets all diagram DOM to clean state then replays actions 0..targetIndex instantly.
  // Used for both backward navigation and dot-click instant jumps.
  function restoreDiagramDOM(targetIndex: number): void {
    const stage = document.getElementById('diagram-stage')!
    // Reset final-reveal state
    slideArea.style.display = ''
    slideArea.style.opacity = ''
    slideArea.style.transition = ''
    diagramBuild.style.display = ''
    stage.style.flex = ''
    stage.style.transition = ''
    diagramFinal.classList.remove('is-visible')
    diagramFinal.setAttribute('aria-hidden', 'true')
    diagramFinal.querySelectorAll<HTMLElement>('.final-layer').forEach(el => {
      el.style.opacity = ''
      el.style.transform = ''
      el.style.transition = ''
    })
    // Reset build-view layers
    diagramBuild.querySelectorAll<HTMLElement>('.diagram-layer').forEach(el => {
      el.classList.remove('is-active', 'is-complete', 'is-pushed')
    })
    diagramBuild.querySelectorAll<HTMLElement>('.domain-chips').forEach(el => {
      el.innerHTML = ''
    })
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
        // Forward: apply the action of the slide we're entering
        applyDiagramAction(targetIndex, false)
      } else {
        // Backward: instantly restore diagram to the target state.
        // Applying the target slide's action again would duplicate chips;
        // instead we replay from scratch up to targetIndex.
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
