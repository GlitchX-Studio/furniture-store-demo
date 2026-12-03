/**
 * Site-wide motion: scroll reveal, 3D card tilt and hero parallax.
 * Started once from App; returns a cleanup function. Does nothing for visitors who ask for reduced motion.
 */
const REVEAL = 'main section:not(.hero) .container > :not([class*="grid"]), .category-card, .product-card';
const TILT = '.product-card, .category-card';

export function startMotion() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const root = document.documentElement;
  root.classList.add('js-motion');

  // 1. Scroll reveal: hide new elements, show them (staggered) as they enter the screen.
  const seen = new WeakSet();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        e.target.classList.add('in');
        // Drop the reveal classes afterwards so the element's own hover transitions work again.
        setTimeout(() => e.target.classList.remove('reveal', 'in'), 1400);
      }
    },
    { rootMargin: '0px 0px -8% 0px' }
  );
  const scan = () =>
    document.querySelectorAll(REVEAL).forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      const i = [...el.parentElement.children].indexOf(el);
      el.style.setProperty('--i', Math.min(i, 6));
      el.classList.add('reveal');
      io.observe(el);
    });
  scan();
  // Pages and live products render after start-up, so watch for new elements.
  const mo = new MutationObserver(scan);
  mo.observe(document.body, { childList: true, subtree: true });

  // 2 + 3. Pointer effects: only for a real mouse, not touch screens.
  let card = null;
  const resetCard = () => {
    if (card) ['--rx', '--ry'].forEach((p) => card.style.removeProperty(p));
    card = null;
  };
  const onMove = (e) => {
    const t = e.target.closest?.(TILT);
    if (t !== card) resetCard();
    if (t) {
      card = t;
      const r = t.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width; // 0..1
      const y = (e.clientY - r.top) / r.height;
      t.style.setProperty('--rx', `${(0.5 - y) * 8}deg`);
      t.style.setProperty('--ry', `${(x - 0.5) * 10}deg`);
      t.style.setProperty('--gx', `${x * 100}%`);
      t.style.setProperty('--gy', `${y * 100}%`);
    }
    const hero = e.target.closest?.('.hero');
    if (hero) {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      hero.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    }
  };
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine) {
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', resetCard);
  }

  return () => {
    io.disconnect();
    mo.disconnect();
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', resetCard);
    root.classList.remove('js-motion');
  };
}
