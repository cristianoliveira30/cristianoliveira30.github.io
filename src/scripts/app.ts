import 'lenis/dist/lenis.css'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

import { format, type Locale, type MessageKey, type MessageVars } from '@/i18n'
import { whenButtonReady } from '@/lib/vlibrasDock'

declare global {
  interface Window {
    VLibras?: { Widget: new (applicationUrl: string) => unknown }
  }
}

gsap.registerPlugin(ScrollTrigger)

const root = document.documentElement
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const HEADER_OFFSET = -80

/* ---------- smooth scroll ---------- */

// Native scrolling when the visitor asked for less motion, and on touch screens (the phone's own inertia is better than any
// smoothing we add, and the extra per-frame work costs battery).
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
const lenis = reduceMotion || !finePointer ? null : new Lenis({ autoRaf: false, lerp: 0.085, anchors: { offset: HEADER_OFFSET } })
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}

let scrollFrame = 0
let lastScrollY = window.scrollY
let headerHidden = false
// Written straight to the bar: a custom property on <html> would invalidate the style of the whole page on every scroll frame.
const progressBar = document.querySelector<HTMLElement>('.scroll-progress')
let scrolled = false
const updateScrollState = () => {
  scrollFrame = 0
  const max = root.scrollHeight - window.innerHeight
  if (progressBar) progressBar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : '0'})`
  const nowScrolled = window.scrollY > 24
  if (nowScrolled !== scrolled) { scrolled = nowScrolled; root.toggleAttribute('data-scrolled', scrolled) }
  // The header steps aside while the visitor reads down and comes back as soon as they scroll up (never while it is in use).
  const y = window.scrollY
  if (Math.abs(y - lastScrollY) > 8) {
    const hide = y > lastScrollY && y > 480 && !document.querySelector('[data-mobile-menu][open]') && !document.activeElement?.closest('.site-header')
    if (hide !== headerHidden) { headerHidden = hide; root.toggleAttribute('data-header-hidden', hide) }
    lastScrollY = y
  }
}
window.addEventListener('scroll', () => { scrollFrame ||= requestAnimationFrame(updateScrollState) }, { passive: true })
updateScrollState()

// Panels are sized to the visible width; 100vw would include the scrollbar and drift a little per panel.
const setScrollbarWidth = () => root.style.setProperty('--sbw', `${window.innerWidth - root.clientWidth}px`)
setScrollbarWidth()
window.addEventListener('resize', setScrollbarWidth)

/* ---------- i18n ---------- */

const STORAGE_KEY = 'portfolio-locale'
const isLocale = (value: unknown): value is Locale => value === 'pt' || value === 'en' || value === 'de'

function initialLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (isLocale(saved)) return saved
  } catch {
    // storage can be unavailable (private mode); fall back to the browser language
  }
  const [language = ''] = (navigator.languages?.[0] ?? navigator.language ?? '').toLowerCase().split('-')
  return isLocale(language) ? language : 'en'
}

/** Rebuilds an element's text as spans (DOM API, so message text is never parsed as HTML). */
function splitInto(element: HTMLElement, build: (word: string) => HTMLElement) {
  const words = (element.textContent ?? '').trim().split(/\s+/)
  element.replaceChildren(...words.flatMap((word, index) => (index ? [document.createTextNode(' '), build(word)] : [build(word)])))
  element.classList.add('is-split')
}

function splitText() {
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((element) => splitInto(element, (word) => {
    const mask = document.createElement('span')
    const inner = document.createElement('span')
    mask.className = 'word-mask'
    inner.className = 'word'
    inner.textContent = word
    mask.append(inner)
    return mask
  }))
  document.querySelectorAll<HTMLElement>('[data-split-words]').forEach((element) => splitInto(element, (word) => {
    const span = document.createElement('span')
    span.className = 'fill-word'
    span.textContent = word
    return span
  }))
}

function orderCvOptions(locale: Locale) {
  const list = document.querySelector('[data-cv-options]')
  const pt = list?.querySelector('[data-cv-lang="pt"]')
  const en = list?.querySelector('[data-cv-lang="en"]')
  if (list && pt && en) list.append(...(locale === 'pt' ? [pt, en] : [en, pt]))
}

let afterLocaleChange: () => void = () => {}
/** Things built in JS (email draft, status messages) that must follow a language change. */
const localeListeners: (() => void)[] = []

function applyLocale(locale: Locale) {
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((element) => {
    const vars = element.dataset.i18nVars ? (JSON.parse(element.dataset.i18nVars) as MessageVars) : undefined
    element.textContent = format(locale, element.dataset.i18n as MessageKey, vars)
  })
  document.querySelectorAll<HTMLElement>('[data-i18n-attr]').forEach((element) => {
    const [attr, key, vars] = JSON.parse(element.dataset.i18nAttr ?? '[]') as [string, MessageKey, MessageVars]
    element.setAttribute(attr, format(locale, key, vars))
  })
  document.querySelectorAll<HTMLElement>('[data-tr-en]').forEach((element) => {
    element.textContent = element.getAttribute(`data-tr-${locale}`) ?? element.textContent
  })
  root.lang = locale === 'pt' ? 'pt-BR' : locale
  document.title = format(locale, 'meta.title')
  document.querySelector('meta[name="description"]')?.setAttribute('content', format(locale, 'meta.description'))
  document.querySelectorAll<HTMLSelectElement>('[data-language-select]').forEach((select) => { select.value = locale })
  orderCvOptions(locale)
  document.querySelectorAll<SVGGElement>('[data-node]').forEach((node) => {
    node.setAttribute('aria-label', `${node.dataset.title}: ${node.dataset[`info${locale[0].toUpperCase()}${locale[1]}`]}`)
  })
  splitText()
  afterLocaleChange()
  localeListeners.forEach((listener) => listener())
}

document.querySelectorAll<HTMLSelectElement>('[data-language-select]').forEach((select) => {
  select.addEventListener('change', () => {
    if (!isLocale(select.value)) return
    try {
      localStorage.setItem(STORAGE_KEY, select.value)
    } catch {
      // ignore: the preference is only a convenience
    }
    applyLocale(select.value)
  })
})

applyLocale(initialLocale())

/* ---------- motion ---------- */

let intro: gsap.core.Timeline | null = null
/** Set while the projects scroll sideways: native #anchors cannot reach a panel inside the moving track. */
let projectNav: { goTo: (panel: HTMLElement, immediate?: boolean) => void, step: (delta: number) => void } | null = null

if (!reduceMotion) {
  // starts when the loader leaves (see runLoader at the end)
  intro = gsap.timeline({ defaults: { ease: 'expo.out' }, paused: true })
    .fromTo('.hero-in', { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.08 }, 0)
    .fromTo('.hero-line .word', { yPercent: 115 }, { yPercent: 0, duration: 1.3, stagger: 0.05 }, 0.15)
    .fromTo('[data-hero-side]', { opacity: 0, x: 60, rotateY: -16 }, { opacity: 1, x: 0, rotateY: 0, duration: 1.6 }, 0.35)
    .fromTo('.code-line', { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.7, stagger: 0.035, ease: 'power3.out' }, 0.6)
    .fromTo('.hero-cue', { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 1 }, 1.3)

  const mm = gsap.matchMedia()

  // Hero stays pinned while the rest of the page slides up over it (it shrinks and darkens underneath).
  // Pin only once the hero's END reaches the bottom of the screen: on phones the hero is taller than
  // the viewport and must be fully scrolled through before the next part starts covering it.
  const coverRange = { trigger: '[data-hero]', start: 'bottom bottom', end: () => `+=${window.innerHeight}`, invalidateOnRefresh: true }
  ScrollTrigger.create({ ...coverRange, pin: true, pinSpacing: false })
  // The hero shrinks while it is covered. Scaling that tall layer re-rasters it on every scroll frame, which a phone cannot do smoothly,
  // so phones only get the darkening; large screens get the full effect.
  gsap.timeline({ scrollTrigger: { ...coverRange, scrub: true } })
    // eases in: the hero stays readable while the card is still far away and darkens as it gets close
    .to('[data-hero-shade]', { opacity: 0.8, ease: 'power1.in' }, 0)
    // fromTo: the cue starts hidden for the intro, so a plain .to would record 0 as its start value
    .fromTo('.hero-cue', { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false }, 0)
  mm.add('(min-width: 768px)', () => {
    gsap.timeline({ scrollTrigger: { ...coverRange, scrub: true } })
      .to('[data-hero-inner]', { scale: 0.92, yPercent: -7, ease: 'none' }, 0)
      .to('.hero-grid', { scale: 1.15, ease: 'none' }, 0)
  })
  // Animating the radius of the whole page body repaints it every frame (it was the main cause of jank when leaving the hero on a
  // throttled phone profile), so only large screens get the scrubbed corners; phones keep a fixed small radius (see main.css).
  mm.add('(min-width: 768px)', () => {
    gsap.fromTo('.stack-over', { borderTopLeftRadius: '2.5rem', borderTopRightRadius: '2.5rem' }, {
      borderTopLeftRadius: '0rem', borderTopRightRadius: '0rem', ease: 'none',
      scrollTrigger: { trigger: '.stack-over', start: 'top bottom', end: 'top top', scrub: true },
    })
  })

  mm.add('(min-width: 768px)', () => {
    // Magnetic buttons: a small pull towards the pointer.
    const cleanups: (() => void)[] = []
    document.querySelectorAll<HTMLElement>('.magnetic').forEach((element) => {
      const xTo = gsap.quickTo(element, 'x', { duration: 0.5, ease: 'power3.out' })
      const yTo = gsap.quickTo(element, 'y', { duration: 0.5, ease: 'power3.out' })
      const move = (event: PointerEvent) => {
        const rect = element.getBoundingClientRect()
        xTo((event.clientX - rect.left - rect.width / 2) * 0.25)
        yTo((event.clientY - rect.top - rect.height / 2) * 0.35)
      }
      const leave = () => { xTo(0); yTo(0) }
      element.addEventListener('pointermove', move)
      element.addEventListener('pointerleave', leave)
      cleanups.push(() => { element.removeEventListener('pointermove', move); element.removeEventListener('pointerleave', leave) })
    })
    return () => cleanups.forEach((cleanup) => cleanup())
  })

  gsap.fromTo('[data-timeline-progress]', { scaleY: 0 }, {
    scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: '[data-timeline]', start: 'top 75%', end: 'bottom 60%', scrub: true },
  })

  // Projects: one full-screen panel per project, scrolled sideways while the section is pinned.
  // Sideways only when the screen is wide and tall enough for a full panel; otherwise panels stack vertically.
  mm.add('(min-width: 900px) and (min-height: 560px)', () => {
    const section = document.querySelector<HTMLElement>('[data-projects]')
    const track = document.querySelector<HTMLElement>('[data-projects-track]')
    const bar = document.querySelector<HTMLElement>('[data-projects-bar]')
    if (!section || !track) return
    section.classList.add('is-horizontal')
    const distance = () => track.scrollWidth - document.documentElement.clientWidth
    // Pager "03 / 11" with previous/next (Apex Students' section rail, applied to the sideways track).
    // Panel positions are measured on refresh only: reading layout on every scroll frame would cost smoothness.
    const panels = gsap.utils.toArray<HTMLElement>('.project-panel', track)
    const counter = section.querySelector<HTMLElement>('[data-projects-current]')
    const stepButtons = section.querySelectorAll<HTMLButtonElement>('[data-projects-step]')
    let lefts: number[] = []
    let current = -1
    const showCurrent = (progress: number) => {
      const x = progress * distance() + document.documentElement.clientWidth / 2
      let index = 0
      lefts.forEach((left, i) => { if (left <= x) index = i })
      if (index === current) return
      current = index
      // only the slide in view plays its entrance; the one leaving hides again (replays when the visitor comes back)
      panels.forEach((panel, i) => panel.classList.toggle('is-active', i === index))
      if (counter) counter.textContent = String(Math.max(1, index)).padStart(2, '0')
      stepButtons.forEach((button) => { button.disabled = Number(button.dataset.projectsStep) < 0 ? index === 0 : index === panels.length - 1 })
    }
    const scroll = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        trigger: section, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 1, invalidateOnRefresh: true,
        onRefresh: (self) => { lefts = panels.map((panel) => panel.offsetLeft); current = -1; showCurrent(self.progress) },
        onUpdate: (self) => { if (bar) bar.style.transform = `scaleX(${self.progress})`; showCurrent(self.progress) },
      },
    })
    const goTo = (index: number, immediate = false) => {
      const trigger = scroll.scrollTrigger
      if (!trigger) return
      const y = Math.min(trigger.end, trigger.start + lefts[gsap.utils.clamp(0, panels.length - 1, index)])
      if (lenis) lenis.scrollTo(y, { immediate, duration: 1.4 })
      else window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' })
    }
    projectNav = { goTo: (panel, immediate) => goTo(panels.indexOf(panel), immediate), step: (delta) => goTo(Math.max(0, current) + delta) }
    gsap.utils.toArray<HTMLElement>('[data-project]').forEach((panel) => {
      // decorations drift at different speeds than the content for depth
      gsap.fromTo(panel.querySelector('[data-orb]'), { xPercent: 60 }, { xPercent: -60, ease: 'none', scrollTrigger: { trigger: panel, containerAnimation: scroll, start: 'left right', end: 'right left', scrub: true } })
      gsap.fromTo(panel.querySelector('.panel-number'), { xPercent: 40 }, { xPercent: -25, ease: 'none', scrollTrigger: { trigger: panel, containerAnimation: scroll, start: 'left right', end: 'right left', scrub: true } })
    })
    return () => {
      section.classList.remove('is-horizontal')
      projectNav = null
      // stacked again: each slide replays its entrance as it scrolls into view
      panels.forEach((panel) => panel.classList.remove('is-active'))
      panels.forEach((panel) => revealObserver.observe(panel))
    }
  })

  // Statements light up word by word while scrolling; rebuilt when the language changes the words.
  let fills: gsap.core.Tween[] = []
  const buildFills = () => {
    fills.forEach((tween) => tween.scrollTrigger?.kill() ?? tween.kill())
    fills = gsap.utils.toArray<HTMLElement>('[data-split-words]').map((element) => gsap.fromTo(element.querySelectorAll('.fill-word'), { opacity: 0.14 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: element, start: 'top 85%', end: 'bottom 45%', scrub: true },
    }))
  }
  buildFills()
  afterLocaleChange = () => { buildFills(); ScrollTrigger.refresh() }
}

/* ---------- reveal on scroll ---------- */

if (reduceMotion) {
  document.querySelectorAll('[data-reveal]').forEach((element) => element.classList.add('is-revealed'))
} else {
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    once: true,
    onEnter: (elements) => elements.forEach((element, order) => {
      (element as HTMLElement).style.setProperty('--reveal-delay', `${Math.min(order, 5) * 110}ms`)
      element.classList.add('is-revealed')
    }),
  })
}

window.addEventListener('load', () => ScrollTrigger.refresh())

/* ---------- initial #hash ---------- */

const initialTarget = window.location.hash && document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
if (initialTarget) {
  requestAnimationFrame(() => {
    if (projectNav && initialTarget.matches('[data-project]')) projectNav.goTo(initialTarget, true)
    else if (lenis) lenis.scrollTo(initialTarget, { immediate: true, offset: HEADER_OFFSET })
    else initialTarget.scrollIntoView()
  })
}

/* ---------- capability blocks: pointer spotlight + staggered entrance ---------- */

document.querySelectorAll<HTMLElement>('[data-capability]').forEach((block) => {
  block.addEventListener('pointermove', (event) => {
    const rect = block.getBoundingClientRect()
    block.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    block.style.setProperty('--my', `${event.clientY - rect.top}px`)
  })
})
if (!reduceMotion) {
  gsap.set('[data-capability]', { opacity: 0, y: 60, rotateX: -8, transformPerspective: 900 })
  ScrollTrigger.batch('[data-capability]', {
    start: 'top 88%',
    once: true,
    onEnter: (blocks) => gsap.to(blocks, { opacity: 1, y: 0, rotateX: 0, duration: 1.1, stagger: 0.12, ease: 'expo.out' }),
  })
}

/* ---------- interactive diagrams ---------- */

const currentLocale = (): Locale => (root.lang.startsWith('pt') ? 'pt' : root.lang === 'de' ? 'de' : 'en')
const infoOf = (node: HTMLElement | SVGElement) => node.dataset[`info${currentLocale()[0].toUpperCase()}${currentLocale()[1]}`] ?? ''

document.querySelectorAll<HTMLElement>('[data-diagram]').forEach((figure) => {
  const pop = figure.querySelector<HTMLElement>('[data-diagram-pop]')
  const nodes = figure.querySelectorAll<SVGGElement>('[data-node]')
  const edges = figure.querySelectorAll<SVGGElement>('.edge')
  let pinned: SVGGElement | null = null

  const show = (node: SVGGElement) => {
    if (!pop) return
    const id = node.dataset.node
    pop.querySelector('strong')!.textContent = node.dataset.title ?? ''
    pop.querySelector('p')!.textContent = infoOf(node)
    // measured on screen, so it stays right however the SVG is scaled or letterboxed
    const box = node.getBoundingClientRect()
    const frame = figure.getBoundingClientRect()
    const below = box.top - frame.top < frame.height * 0.3
    const half = Math.min(160, frame.width / 2)
    // scrollLeft: on small screens the figure scrolls sideways and the popover lives in that scrolled space
    const scroll = figure.scrollLeft
    pop.style.left = `${Math.min(scroll + frame.width - half, Math.max(scroll + half, box.left - frame.left + scroll + box.width / 2))}px`
    pop.style.top = `${(below ? box.bottom : box.top) - frame.top}px`
    pop.classList.toggle('is-below', below)
    pop.hidden = false
    figure.classList.add('is-focused')
    nodes.forEach((other) => other.classList.toggle('is-active', other === node))
    edges.forEach((edge) => edge.classList.toggle('is-active', edge.dataset.from === id || edge.dataset.to === id))
  }
  const hide = () => {
    if (pinned || !pop) return
    pop.hidden = true
    figure.classList.remove('is-focused')
    nodes.forEach((node) => node.classList.remove('is-active'))
    edges.forEach((edge) => edge.classList.remove('is-active'))
  }

  nodes.forEach((node) => {
    node.addEventListener('pointerenter', () => { if (!pinned) show(node) })
    node.addEventListener('pointerleave', hide)
    node.addEventListener('focus', () => show(node))
    node.addEventListener('blur', () => { pinned = null; hide() })
    // tap / Enter keeps the popover open until tapped again
    const toggle = () => { pinned = pinned === node ? null : node; if (pinned) show(node); else hide() }
    node.addEventListener('click', toggle)
    node.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle() } })
  })
  document.addEventListener('pointerdown', (event) => { if (pinned && !figure.contains(event.target as Node)) { pinned = null; hide() } })
})

// Blocks and flow lines draw in the first time a diagram is on screen (works inside the sideways scroll too).
const drawObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
  if (!entry.isIntersecting) return
  entry.target.classList.add('is-drawn')
  drawObserver.unobserve(entry.target)
}), { threshold: 0.3 })
document.querySelectorAll('[data-diagram]').forEach((figure) => drawObserver.observe(figure))

// Project slides play their entrance once they are active (main.css, "slide entrance"). Sideways, the pinned track
// picks the active slide; stacked (phones, short screens), a slide becomes active when it scrolls into view.
const projectsSection = document.querySelector<HTMLElement>('[data-projects]')
const revealObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
  if (!entry.isIntersecting || projectsSection?.classList.contains('is-horizontal')) return
  entry.target.classList.add('is-active')
  revealObserver.unobserve(entry.target)
}), { rootMargin: '0px 0px -18% 0px' })
if (projectsSection && !reduceMotion) {
  projectsSection.classList.add('has-reveal')
  projectsSection.querySelectorAll('[data-project]').forEach((panel) => revealObserver.observe(panel))
}

// Sections whose looping animations should only run while visible (see the end of main.css).
const liveObserver = new IntersectionObserver((entries) => entries.forEach((entry) => entry.target.classList.toggle('is-live', entry.isIntersecting)), { rootMargin: '10% 0px' })
document.querySelectorAll('[data-hero], [data-project], [data-diagram], .project-intro').forEach((element) => liveObserver.observe(element))

/* ---------- mobile menu ---------- */

const menu = document.querySelector<HTMLDetailsElement>('[data-mobile-menu]')
if (menu) {
  // Close after choosing a destination, but keep it open when using the language select.
  menu.addEventListener('click', (event) => { if ((event.target as HTMLElement).closest('nav a')) menu.open = false })
  document.addEventListener('pointerdown', (event) => { if (menu.open && !menu.contains(event.target as Node)) menu.open = false })
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') menu.open = false })
}

/* ---------- high contrast (Apex Students' useTheme: remembered, applied before paint in BaseLayout) ---------- */

const CONTRAST_KEY = 'portfolio-contrast'
const contrastButtons = document.querySelectorAll<HTMLButtonElement>('[data-contrast-toggle]')
const syncContrast = () => contrastButtons.forEach((button) => button.setAttribute('aria-pressed', String(root.dataset.contrast === 'high')))
contrastButtons.forEach((button) => button.addEventListener('click', () => {
  const on = root.dataset.contrast !== 'high'
  if (on) root.dataset.contrast = 'high'
  else delete root.dataset.contrast
  try {
    if (on) localStorage.setItem(CONTRAST_KEY, 'high')
    else localStorage.removeItem(CONTRAST_KEY)
  } catch {
    // no storage: the choice lasts for this visit
  }
  syncContrast()
}))
syncContrast()

/* ---------- current section in the menu (Apex Students' SectionRail) ---------- */

// Observers instead of scroll math: no layout reads per frame. A thin band in the middle of the screen decides;
// when two sections overlap there (the page sliding over the pinned hero), the later one is on top and wins.
const navAnchors = [...document.querySelectorAll<HTMLAnchorElement>('.nav-link, .mobile-nav-link, .header-action')]
const trackedSections = ['inicio', ...new Set(navAnchors.map((anchor) => anchor.hash.slice(1)))]
  .map((id) => document.getElementById(id))
  .filter((element): element is HTMLElement => element !== null)
const sectionsInBand = new Set<string>()
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => { if (entry.isIntersecting) sectionsInBand.add(entry.target.id); else sectionsInBand.delete(entry.target.id) })
  const currentId = trackedSections.map((element) => element.id).filter((id) => sectionsInBand.has(id)).pop()
  navAnchors.forEach((anchor) => {
    if (currentId && currentId !== 'inicio' && anchor.hash === `#${currentId}`) anchor.setAttribute('aria-current', 'true')
    else anchor.removeAttribute('aria-current')
  })
}, { rootMargin: '-45% 0px -50% 0px' })
trackedSections.forEach((element) => sectionObserver.observe(element))

/* ---------- jump to a project ---------- */

document.querySelectorAll<HTMLAnchorElement>('[data-project-jump]').forEach((link) => link.addEventListener('click', (event) => {
  const panel = document.getElementById(link.hash.slice(1))
  if (!panel) return
  if (projectNav) {
    // stop Lenis' own anchor handling (it would aim at the pinned section, not at the panel inside the track)
    event.preventDefault()
    event.stopPropagation()
    projectNav.goTo(panel)
    history.replaceState(null, '', link.hash)
  }
  panel.focus({ preventScroll: true })
}))
document.querySelectorAll<HTMLButtonElement>('[data-projects-step]').forEach((button) => button.addEventListener('click', () => {
  projectNav?.step(Number(button.dataset.projectsStep))
}))

/* ---------- contact composer + copy email (Apex Students' StartJourney: a few choices, then one clear action) ---------- */

const compose = document.querySelector<HTMLElement>('[data-compose]')
if (compose) {
  const mail = compose.querySelector<HTMLAnchorElement>('[data-compose-mail]')
  const copyButton = compose.querySelector<HTMLButtonElement>('[data-copy-email]')
  const status = compose.querySelector<HTMLElement>('[data-copy-status]')
  const email = copyButton?.dataset.copyEmail ?? ''
  const updateDraft = () => {
    const topic = compose.querySelector<HTMLInputElement>('[data-topic]:checked')?.value ?? 'job'
    const subject = format(currentLocale(), 'contact.mail.subject', { topic: `contact.topic.${topic}` as MessageKey })
    const body = `${format(currentLocale(), 'contact.mail.greeting')}\n\n${format(currentLocale(), `contact.mail.${topic}` as MessageKey)}\n\n`
    if (mail) mail.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }
  compose.addEventListener('change', updateDraft)
  localeListeners.push(updateDraft)
  updateDraft()

  let resetCopy = 0
  copyButton?.addEventListener('click', async () => {
    let copied = true
    try {
      await navigator.clipboard.writeText(email)
    } catch {
      copied = false // no clipboard permission (or insecure context): tell the visitor where the address is
    }
    copyButton.classList.toggle('is-copied', copied)
    if (status) status.textContent = format(currentLocale(), copied ? 'contact.copied' : 'contact.copyFailed')
    window.clearTimeout(resetCopy)
    resetCopy = window.setTimeout(() => {
      copyButton.classList.remove('is-copied')
      if (status) status.textContent = ''
    }, 2400)
  })
}

/* ---------- velocity marquee (the classic Lenis + ScrollTrigger band: speed, direction and lean follow the scroll) ---------- */

const marqueeTrack = document.querySelector<HTMLElement>('[data-marquee-track]')
if (marqueeTrack && !reduceMotion) {
  const group = marqueeTrack.firstElementChild as HTMLElement
  let width = group.offsetWidth
  const measure = () => { width = group.offsetWidth }
  window.addEventListener('resize', measure)
  void document.fonts.ready.then(measure)
  const setX = gsap.quickSetter(marqueeTrack, 'x', 'px')
  const skewTo = gsap.quickTo(marqueeTrack, 'skewX', { duration: 0.6, ease: 'power3.out' })
  let x = 0
  let direction = -1
  let velocity = 0
  let lean = 0
  // Only on the ticker while the band is on screen: an always-registered callback keeps GSAP's clock running every frame,
  // which on a slow phone costs smoothness in every other section.
  const tick = (_time: number, deltaMs: number) => {
    if (!width) return
    if (Math.abs(velocity) > 30) direction = velocity > 0 ? -1 : 1
    x = gsap.utils.wrap(-width, 0, x + direction * (0.6 + Math.min(Math.abs(velocity) / 350, 7)) * (deltaMs / 16.67))
    setX(x)
    const nextLean = Math.round(gsap.utils.clamp(-7, 7, -velocity / 280) * 10) / 10
    if (nextLean !== lean) { lean = nextLean; skewTo(lean) }
    velocity *= 0.9 // ScrollTrigger stops reporting when the scroll stops; let the boost fade out
  }
  ScrollTrigger.create({
    trigger: marqueeTrack.parentElement, start: 'top bottom', end: 'bottom top',
    onToggle: (self) => { if (self.isActive) gsap.ticker.add(tick); else gsap.ticker.remove(tick) },
    onUpdate: (self) => { velocity = self.getVelocity() },
  })
}

/* ---------- CV dialog ---------- */

const dialog = document.querySelector<HTMLDialogElement>('[data-cv-dialog]')
if (dialog) {
  document.querySelectorAll('[data-cv-open]').forEach((button) => button.addEventListener('click', () => {
    lenis?.stop()
    dialog.showModal()
    dialog.querySelector<HTMLAnchorElement>('.cv-option')?.focus()
  }))
  dialog.querySelector('[data-cv-close]')?.addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close() })
  dialog.addEventListener('close', () => lenis?.start())
  // Let the browser start the download before the dialog goes away.
  dialog.querySelectorAll('.cv-option').forEach((option) => option.addEventListener('click', () => window.setTimeout(() => dialog.close(), 250)))
}

/* ---------- VLibras (loaded when the browser is idle; it is heavy and not needed for first paint) ---------- */

const vlibrasRoot = document.querySelector<HTMLElement>('[data-vlibras]')
if (vlibrasRoot) {
  const load = () => {
    const script = document.createElement('script')
    script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js'
    script.async = true
    script.addEventListener('load', () => {
      if (!window.VLibras || vlibrasRoot.dataset.initialized) return
      new window.VLibras.Widget('https://vlibras.gov.br/app')
      vlibrasRoot.dataset.initialized = 'true'
      whenButtonReady()
    }, { once: true })
    document.head.append(script)
  }
  // Not needed until the visitor interacts: waiting for the first touch, key or scroll keeps it off the critical path
  // (it pulls a large script and its own assets). Skipped entirely when the connection asked to save data.
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  if (!connection?.saveData) {
    const start = () => {
      ;['pointerdown', 'keydown', 'scroll'].forEach((type) => window.removeEventListener(type, start))
      if ('requestIdleCallback' in window) window.requestIdleCallback(load, { timeout: 2000 })
      else setTimeout(load, 500)
    }
    ;['pointerdown', 'keydown', 'scroll'].forEach((type) => window.addEventListener(type, start, { once: true, passive: true }))
  }
}

/* ---------- intro loader ---------- */

// Real signals (window load, fonts) plus a short minimum, so the curtain never just flashes. A timeout caps the wait on slow networks.
function runLoader() {
  const loader = document.querySelector<HTMLElement>('[data-loader]')
  if (!loader || reduceMotion) {
    root.classList.remove('is-loading')
    loader?.remove()
    intro?.play()
    return
  }
  lenis?.stop()
  const count = loader.querySelector<HTMLElement>('[data-loader-count]')
  const bar = loader.querySelector<HTMLElement>('[data-loader-bar]')
  const state = { value: 0 }
  const render = () => {
    if (count) count.textContent = String(Math.round(state.value))
    if (bar) bar.style.transform = `scaleX(${state.value / 100})`
  }
  let target = 0
  let leaving = false
  const bump = (amount: number) => {
    target = Math.min(100, target + amount)
    gsap.to(state, { value: target, duration: 0.5, ease: 'power2.out', overwrite: true, onUpdate: render, onComplete: () => { if (target >= 100) leave() } })
  }
  const leave = () => {
    if (leaving) return
    leaving = true
    state.value = 100
    render()
    gsap.timeline({
      onComplete: () => {
        root.classList.remove('is-loading')
        loader.remove()
        lenis?.start()
        setScrollbarWidth()
        ScrollTrigger.refresh()
      },
    })
      .to('.loader-mark, .loader-count', { opacity: 0, y: -24, duration: 0.35, ease: 'power2.in' })
      .to(loader, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, 0.2)
      .add(() => { intro?.play() }, 0.55)
  }
  const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }))
  void loaded.then(() => bump(45))
  void document.fonts.ready.then(() => bump(25))
  window.setTimeout(() => bump(30), 600)
  window.setTimeout(() => { target = 100; bump(0) }, 4500)
}
runLoader()
