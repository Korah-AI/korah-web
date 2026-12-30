/* Landing hero after the glass opening: the spinning headline, the phone screens that change with it,
   and the phone's tilt toward the pointer. Starts on the "heroreveal" event from hero-glass.js, or
   straight away when there is no opening to wait for. */
(function () {
  const hero = document.getElementById('home');
  const roles = [...document.querySelectorAll('#rotRole > .ln-rot')];
  const tails = [...document.querySelectorAll('#rotTail > .ln-rot')];
  const subjects = [...document.querySelectorAll('#rotSubject > .ln-rot')];
  const screen = hero.querySelector('.phone-screen');
  const slides = [...hero.querySelectorAll('.phone-slide')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* `from` is the phrase rolling out of the bottom. The rest park above without a transition. */
  function pick(els, i, from) {
    els.forEach((el, n) => {
      el.classList.toggle('is-on', n === i);
      el.classList.toggle('is-below', n === from);
    });
  }
  const light = (i) => slides.forEach((s, n) => s.classList.toggle('is-on', n === i));

  let cur = 0;
  function showPair(i) {
    pick(roles, i, cur);
    pick(subjects, i, cur);
    light(i);
    cur = i;
  }
  /* The last pass turns the whole second line, so "for" leaves with its subject */
  function showFinale(from) {
    pick(roles, roles.length - 1, from);
    pick(tails, 1, from === -1 ? -1 : 0);
    light(slides.length - 1);
  }

  /* Each gap is longer than the last by the same ratio, so the spin loses speed. The last pass waits a
     little, then takes over a second to land. */
  const FAST = 40, SLOW = 620, LAND = 1250, HOLD = 420, TICKS = 15;
  const RATIO = Math.pow(SLOW / FAST, 1 / (TICKS - 1));
  let tick = 0, delay = FAST;
  function spin() {
    tick++;
    const last = tick === TICKS;
    hero.style.setProperty('--rot-dur', `${last ? LAND : Math.round(delay)}ms`);
    if (last) {
      hero.classList.add('is-landing');
      screen.classList.remove('is-spinning');
      showFinale(cur);
      return;
    }
    showPair(tick % subjects.length);
    delay *= RATIO;
    setTimeout(spin, tick + 1 === TICKS ? delay + HOLD : delay);
  }

  function start() {
    setTimeout(() => {
      screen.classList.add('is-spinning');
      spin();
    }, 700);
  }

  if (still) { showFinale(-1); return; }
  if (hero.classList.contains('gl-intro')) hero.addEventListener('heroreveal', start, { once: true });
  else start();

  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const tilt = hero.querySelector('.phone-tilt');
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    tilt.style.transform = `rotateY(${(x * 16).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`;
  });
  hero.addEventListener('pointerleave', () => { tilt.style.transform = ''; });
}());
