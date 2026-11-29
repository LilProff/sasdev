import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const root = document.documentElement;
const moving = root.classList.contains('moving');
const finePointer = matchMedia('(pointer: fine)').matches;
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll<T>(s)];

/* Smooth scrolling ------------------------------------------------------ */
let lenis: Lenis | null = null;
if (moving) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
$$<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href')!;
    const target = id === '#top' ? document.body : $(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target as HTMLElement, { offset: id === '#top' ? 0 : -70, duration: 1.4 });
    else target.scrollIntoView();
    history.replaceState(null, '', id);
  });
});

/* Header: tuck away going down, return going up ----------------------------- */
const head = $('.site-head');
let lastY = 0;
const onScroll = () => {
  const y = window.scrollY;
  head?.classList.toggle('is-solid', y > 40);
  head?.classList.toggle('is-hidden', y > 400 && y > lastY + 2);
  if (y < lastY - 2) head?.classList.remove('is-hidden');
  lastY = y;
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Copy email ------------------------------------------------------------- */
$$<HTMLButtonElement>('[data-copy]').forEach((btn) => {
  const label = $('[data-copy-label]', btn)!;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy!);
      label.textContent = 'Email copied';
    } catch {
      label.textContent = 'Copy failed, select the address instead';
    }
    setTimeout(() => (label.textContent = 'Copy email'), 2200);
  });
});

/* System map: details on tap ------------------------------------------------ */
type MapNode = { id: string; label: string; sub: string; detail: string; stack?: string };
const mapData: MapNode[] = JSON.parse($('#systems-data')?.textContent || '[]');
const detail = $('#node-detail');
const nodeButtons = $$<HTMLButtonElement>('[data-node]');
const closeDetail = (focusBack = false) => {
  if (!detail || detail.hidden) return;
  const open = nodeButtons.find((b) => b.getAttribute('aria-expanded') === 'true');
  detail.hidden = true;
  nodeButtons.forEach((b) => b.setAttribute('aria-expanded', 'false'));
  if (focusBack) open?.focus();
};
nodeButtons.forEach((btn) => {
  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const n = mapData.find((m) => m.id === btn.dataset.node);
    if (!n || !detail) return;
    if (btn.getAttribute('aria-expanded') === 'true') return closeDetail();
    nodeButtons.forEach((b) => b.setAttribute('aria-expanded', String(b === btn)));
    $('.detail-title', detail)!.textContent = n.label;
    $('.detail-text', detail)!.textContent = n.detail;
    $('.detail-stack', detail)!.textContent = n.stack ? `Built with ${n.stack}` : '';
    detail.hidden = false;
    if (moving) gsap.fromTo(detail, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' });
  });
});
$('.detail-close')?.addEventListener('click', (e) => { e.stopPropagation(); closeDetail(true); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDetail(true); });
document.addEventListener('click', (e) => { if (detail && !detail.contains(e.target as Node)) closeDetail(); });

if (moving) {
  document.fonts.ready.then(start);
}

function start() {
  heroIntro();
  mapStory();
  reel();
  pageGlide();
  timeline();
  reveals();
  ScrollTrigger.refresh();
}

/* Hero: the name stretches into place, then answers the pointer -------------- */
function heroIntro() {
  const name = $('[data-name]');
  if (!name) return;
  const chars = $$('.ch', name);

  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.fromTo(chars,
    { '--w': 50, '--wg': 200, opacity: 0, y: 30 },
    { '--w': 100, '--wg': 800, opacity: 1, y: 0, duration: 1.6, stagger: { each: 0.035 } })
    .fromTo('[data-portrait]', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' }, 0.15)
    .fromTo('[data-portrait] img', { scale: 1.25 }, { scale: 1, duration: 1.8 }, 0.15)
    .fromTo('[data-hero-in]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.7);

  // The photo drifts slightly as you scroll away from the hero.
  gsap.to('[data-portrait] img', {
    yPercent: 8, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });

  if (!finePointer) return;
  tl.eventCallback('onComplete', () => {
    const hero = $('.hero')!;
    const setters = chars.map((c) => ({
      el: c,
      w: gsap.quickTo(c, '--w', { duration: 0.6, ease: 'power3.out' }),
      wg: gsap.quickTo(c, '--wg', { duration: 0.6, ease: 'power3.out' }),
      x: 0, y: 0,
    }));
    const measure = () => setters.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      s.x = r.left + r.width / 2;
      s.y = r.top + r.height / 2 + window.scrollY;
    });
    measure();
    window.addEventListener('resize', measure);
    hero.addEventListener('pointermove', (e) => {
      const py = e.clientY + window.scrollY;
      setters.forEach((s) => {
        const d = Math.hypot((e.clientX - s.x) / 1.4, py - s.y);
        const f = Math.max(0, 1 - d / 260);
        s.w(100 + f * 40);
        s.wg(800 + f * 100);
      });
    });
    hero.addEventListener('pointerleave', () => setters.forEach((s) => { s.w(100); s.wg(800); }));
  });
}

/* System map: packets run the routes; scrolling tells the story ------------- */
function mapStory() {
  const section = $('#systems');
  const packets = $('[data-packets]');
  if (!section || !packets) return;
  section.classList.add('is-story');

  const svgNS = 'http://www.w3.org/2000/svg';
  const routeEls = $$<SVGPathElement>('.route-lit', section);
  const packetsByRoute = new Map<string, SVGCircleElement[]>();
  routeEls.forEach((path) => {
    const len = path.getTotalLength();
    const count = len > 250 ? 2 : 1;
    const list: SVGCircleElement[] = [];
    for (let i = 0; i < count; i++) {
      const c = document.createElementNS(svgNS, 'circle');
      c.setAttribute('r', '7');
      c.setAttribute('class', 'packet dim');
      packets.appendChild(c);
      list.push(c);
      gsap.to(c, {
        motionPath: { path, align: path, alignOrigin: [0.5, 0.5] },
        duration: Math.max(1.6, len / 140),
        ease: 'none',
        repeat: -1,
        delay: (i * len) / 140 / count,
      });
    }
    packetsByRoute.set(path.id, list);
  });

  const steps = $$('[data-step]', section);
  const setStep = (step: HTMLElement) => {
    steps.forEach((s) => s.classList.toggle('on', s === step));
    const nodes = (step.dataset.nodes || '').split(' ');
    const routes = (step.dataset.routes || '').split(' ').filter(Boolean);
    nodeButtons.forEach((b) => b.classList.toggle('on', nodes.includes(b.dataset.node!)));
    routeEls.forEach((p) => p.classList.toggle('on', routes.includes(p.id)));
    packetsByRoute.forEach((list, id) => list.forEach((c) => c.classList.toggle('dim', !routes.includes(id))));
  };
  steps.forEach((step) => {
    ScrollTrigger.create({
      trigger: step,
      start: 'top 60%',
      end: 'bottom 60%',
      onToggle: (self) => self.isActive && setStep(step),
    });
  });
  // Before the first step, show the whole network quietly lit.
  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    onLeaveBack: () => steps.forEach((s) => s.classList.remove('on')),
  });
}

/* Work: sideways reel on wide screens ----------------------------------- */
function reel() {
  const reelEl = $('[data-reel]');
  const track = $('[data-track]');
  if (!reelEl || !track) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', () => {
    reelEl.classList.add('is-sideways');
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 64);
    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: reelEl,
        pin: reelEl,
        start: 'center 52%',
        end: () => `+=${distance()}`,
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(track, { clearProps: 'x' });
      reelEl.classList.remove('is-sideways');
    };
  });
}

/* Night to day: the page itself changes colour for the CV part -------------- */
function pageGlide() {
  const days = $$('[data-theme="day"]');
  if (!days.length) return;
  ScrollTrigger.create({
    trigger: days[0],
    endTrigger: days[days.length - 1],
    start: 'top 55%',
    end: 'bottom 45%',
    toggleClass: { targets: document.body, className: 'is-day' },
  });
}

/* Experience line fills as you read ----------------------------------- */
function timeline() {
  const fill = $('[data-tl-fill]');
  if (!fill) return;
  gsap.fromTo(fill, { scaleY: 0 }, {
    scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: '[data-timeline]', start: 'top 70%', end: 'bottom 70%', scrub: true },
  });
}

/* Headings stretch open as they arrive; other text simply fades in ---------- */
function reveals() {
  $$('[data-reveal]').forEach((el) => {
    const isHeading = /^H[1-3]$/.test(el.tagName);
    const finalW = getComputedStyle(el).fontVariationSettings.match(/[\d.]+/)?.[0] ?? '82';
    gsap.fromTo(el,
      isHeading ? { opacity: 0, fontVariationSettings: "'wdth' 50" } : { opacity: 0, y: 18 },
      {
        opacity: 1,
        ...(isHeading ? { fontVariationSettings: `'wdth' ${finalW}` } : { y: 0 }),
        duration: isHeading ? 1.4 : 0.9,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      });
  });
}
