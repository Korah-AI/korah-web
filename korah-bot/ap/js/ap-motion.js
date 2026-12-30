// Motion shared by the AP hub, the Learn tabs and the question player: screens
// slide, flashcards fade and flip, sections roll open, popups fade out.
// Everything happens at once, without animation, for prefers-reduced-motion.
export const EASE = 'cubic-bezier(.23, 1, .32, 1)', SLIDE_MS = 380;
export const noMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Keyframes for swap(). dir is 1 for forward and -1 for back.
export const slide = dir => ({
  out: { opacity: [1, 0], transform: ['none', `translateX(${dir * -3}rem)`] },
  in: { opacity: [0, 1], transform: [`translateX(${dir * 3}rem)`, 'none'] },
  timing: { duration: SLIDE_MS, easing: EASE },
});

// Moves from one screen to the next. update() changes the page and returns the
// element that is new. A copy of the old one (.ap-ghost) leaves while it comes in,
// so the page itself is ready to use right away. host must be positioned.
export function swap(host, old, update, motion) {
  if (noMotion.matches || !old?.offsetParent) return void update();
  host.querySelectorAll(':scope > .ap-ghost').forEach(el => el.remove());  // a quick second click
  old.getAnimations().forEach(a => a.cancel());
  const from = old.getBoundingClientRect(), ghost = old.cloneNode(true);
  const typed = old.querySelectorAll('input, textarea');
  ghost.querySelectorAll('input, textarea').forEach((el, i) => { if (el.type !== 'file') el.value = typed[i].value; });
  ghost.classList.add('ap-ghost');
  ghost.inert = true;
  ghost.setAttribute('aria-hidden', 'true');
  const next = update(), box = host.getBoundingClientRect();
  Object.assign(ghost.style, { left: `${from.left - box.left - host.clientLeft}px`, top: `${from.top - box.top - host.clientTop}px`, width: `${from.width}px`, height: `${from.height}px` });
  host.append(ghost);
  ghost.animate(motion.out, { ...motion.timing, fill: 'forwards' }).onfinish = () => ghost.remove();
  next?.animate(motion.in, motion.timing);
}

// Rolls an element open, or shut and then calls done().
export function roll(el, open = true, done = () => {}) {
  if (!el || noMotion.matches) return done();
  el.getAnimations().forEach(a => a.cancel());
  const s = getComputedStyle(el), full = { height: s.height, opacity: 1 }, shut = { height: 0, opacity: 0 };
  ['paddingTop', 'paddingBottom', 'marginTop', 'marginBottom'].forEach(k => { full[k] = s[k]; shut[k] = 0; });
  el.style.overflow = 'hidden';
  const move = el.animate(open ? [shut, full] : [full, shut], { duration: 320, easing: EASE, fill: open ? 'none' : 'forwards' });
  move.onfinish = () => { el.style.overflow = ''; done(); move.cancel(); };
}

// Fades a <dialog> out, then closes it. The backdrop fades with .is-closing.
export function closeDialog(dialog, done = () => {}) {
  if (dialog.classList.contains('is-closing')) return;
  if (noMotion.matches) { dialog.close(); return done(); }
  dialog.classList.add('is-closing');
  const move = dialog.animate({ opacity: [1, 0], transform: ['none', 'scale(0.97)'] }, { duration: 160, easing: 'ease-out', fill: 'forwards' });
  move.onfinish = () => { dialog.classList.remove('is-closing'); dialog.close(); move.cancel(); done(); };
}
