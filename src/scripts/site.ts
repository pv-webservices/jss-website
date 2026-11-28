import './enquiry';

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const reveals = document.querySelectorAll<HTMLElement>('[data-reveal]');
if (!motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.remove('reveal-pending'); observer.unobserve(entry.target); }
  }, { threshold: 0.07 });
  reveals.forEach(el => { el.classList.add('reveal-pending'); observer.observe(el); });
  motion.addEventListener('change', () => { if (motion.matches) { reveals.forEach(el => el.classList.remove('reveal-pending')); observer.disconnect(); } });
}
// Hero slideshow: advances on a timer and deliberately does not pause on hover or touch.
// It only waits while the tab is hidden, so a returning visitor does not see a burst of changes.
const HERO_INTERVAL_MS = 5000;
const HERO_WARM_DELAY_MS = 2500;
const heroSlides = Array.from(document.querySelectorAll<HTMLElement>('[data-hero-slide]'));
const heroDots = Array.from(document.querySelectorAll<HTMLElement>('.hero-dots span'));
if (heroSlides.length > 1) {
  let current = 0;
  let timer = 0;
  // Later slides are lazy. Fetch only the next one, a few seconds before it fades in,
  // so the slideshow never competes with the first image or the rest of the page for bandwidth.
  const warm = (index: number) => {
    const img = heroSlides[index % heroSlides.length].querySelector<HTMLImageElement>('img[data-src]');
    if (!img) return;
    img.srcset = img.dataset.srcset ?? '';
    img.src = img.dataset.src ?? img.src;
    img.removeAttribute('data-src');
  };
  const show = (next: number) => {
    heroSlides[current].classList.remove('is-active');
    heroDots[current]?.classList.remove('is-active');
    current = next;
    heroSlides[current].classList.add('is-active');
    heroDots[current]?.classList.add('is-active');
    warm(current + 1);
  };
  const start = () => { window.clearInterval(timer); timer = window.setInterval(() => show((current + 1) % heroSlides.length), HERO_INTERVAL_MS); };
  const warmFirst = () => window.setTimeout(() => warm(1), HERO_WARM_DELAY_MS);
  if (document.readyState === 'complete') warmFirst(); else window.addEventListener('load', warmFirst, { once: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) window.clearInterval(timer); else start(); });
  start();
}
const header = document.querySelector<HTMLElement>('.site-header');
const progress = document.querySelector<HTMLElement>('.scroll-progress');
const heroMedia = document.querySelector<HTMLElement>('.hero-media');
const PARALLAX_MIN_WIDTH = 900;
let scheduled = false;
const updateScroll = () => {
  const scroll = window.scrollY;
  header?.classList.toggle('scrolled', scroll > 45);
  if (progress) progress.style.transform = `scaleX(${scroll / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)})`;
  if (heroMedia && !motion.matches && window.innerWidth > PARALLAX_MIN_WIDTH && scroll < 900) heroMedia.style.transform = `translate3d(0, ${scroll * 0.18}px, 0)`;
  scheduled = false;
};
window.addEventListener('scroll', () => { if (!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); } }, { passive: true });
requestAnimationFrame(updateScroll); // deferred: reading scroll metrics during script evaluation forces a full layout
const menu = document.querySelector<HTMLDialogElement>('#mobile-menu');
const toggle = document.querySelector<HTMLButtonElement>('.menu-toggle');
const closeMenu = () => { menu?.close(); };
toggle?.addEventListener('click', () => { menu?.showModal(); toggle.setAttribute('aria-expanded', 'true'); document.body.classList.add('menu-open'); });
menu?.querySelector('.menu-close')?.addEventListener('click', closeMenu);
menu?.addEventListener('click', event => { if (event.target === menu) closeMenu(); });
menu?.addEventListener('close', () => { toggle?.setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-open'); toggle?.focus(); });
menu?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
const megaToggle = document.querySelector<HTMLButtonElement>('.mega-toggle');
const mega = document.querySelector<HTMLElement>('#services-mega');
const setMega = (open: boolean) => { if (!mega) return; mega.hidden = !open; megaToggle?.setAttribute('aria-expanded', String(open)); };
megaToggle?.addEventListener('click', event => {
  const open = Boolean(mega?.hidden);
  setMega(open);
  if (open && event.detail === 0) mega?.querySelector('a')?.focus();
});
document.addEventListener('click', event => {
  if (!mega || mega.hidden || !(event.target instanceof Node)) return;
  if (!mega.contains(event.target) && !megaToggle?.contains(event.target)) setMega(false);
});
document.addEventListener('keydown', event => { if (event.key === 'Escape' && mega && !mega.hidden) { setMega(false); megaToggle?.focus(); } });
mega?.addEventListener('focusout', event => { if (event.relatedTarget instanceof Node && !mega.contains(event.relatedTarget) && event.relatedTarget !== megaToggle) setMega(false); });
const mobileNav = window.matchMedia('(max-width: 1140px)');
mobileNav.addEventListener('change', event => {
  if (event.matches) setMega(false);
  else if (menu?.open) closeMenu();
});
window.addEventListener('pageshow', () => {
  if (menu?.open) closeMenu();
  setMega(false);
});
