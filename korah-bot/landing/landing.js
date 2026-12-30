/* Landing page: theme, nav, school row and recordings. The hero is in hero-glass.js. */
(function () {
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);

  $('themeBtn').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('korah_theme', root.dataset.theme);
  });

  const nav = $('navbar');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* The set is laid down twice so the row loops without a seam */
  const schools = [
    ['harvard', 'Harvard'], ['yale', 'Yale'], ['princeton', 'Princeton'], ['stanford', 'Stanford'], ['mit', 'MIT'], ['columbia', 'Columbia'],
    ['upenn', 'Penn'], ['caltech', 'Caltech'], ['cornell', 'Cornell'], ['brown', 'Brown'], ['uchicago', 'UChicago'], ['duke', 'Duke'],
  ];
  const row = schools.map(([file, name]) => `<span class="ln-uni"><img src="logo-images/universities/${file}.png" alt=""/>${name}</span>`).join('');
  $('marqueeTrack').innerHTML = `${row}<span aria-hidden="true" style="display:contents">${row}</span>`;

  /* Recordings play only while they are on screen. With reduced motion they wait for the play button. */
  const videos = document.querySelectorAll(':is(.ln-shot, .ln-well) video');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    videos.forEach((v) => { v.controls = true; });
  } else {
    const io = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) target.play().catch(() => { target.controls = true; });
      else target.pause();
    }), { threshold: 0.15 });
    videos.forEach((v) => io.observe(v));
  }

  /* Removed with the #try section in index.html.
  const questions = [
    {
      subject: 'Math', tone: 'k-green', answer: 1,
      prompt: 'The function <span class="m"><i>f</i>(<i>x</i>) = 2<i>x</i>² − 12<i>x</i> + 23</span> is defined for all real numbers <span class="m"><i>x</i></span>. What is the minimum value of <span class="m"><i>f</i>(<i>x</i>)</span>?',
      options: ['3', '5', '12', '23'],
      hint: 'In Desmos, type the function and click the lowest point. The question asks for its <i>y</i>-value.',
      why: 'Completing the square gives 2(<i>x</i> − 3)² + 5. The squared part is never below 0, so the lowest value is 5.',
    },
    {
      subject: 'Reading and Writing', tone: 'k-blue', answer: 1,
      prompt: 'An octopus has no bones in its ______ it can squeeze through almost any gap wider than its beak. Which choice follows the conventions of Standard English?',
      options: ['body,', 'body;', 'body', 'body, and,'],
      hint: 'Read each side of the blank on its own. Could both stand as a full sentence?',
      why: 'Both sides are complete sentences, so a semicolon can join them. A comma alone makes a comma splice.',
    },
    {
      subject: 'AP Biology', tone: 'k-teal', answer: 2,
      prompt: 'A red blood cell is placed in distilled water. What happens to the cell?',
      options: ['Water leaves and it shrinks', 'Salt enters and it shrinks', 'Water enters and it swells', 'Nothing, it is already in balance'],
      hint: 'Water moves toward the side with more dissolved solute. Which side is that?',
      why: 'The cell holds more solute than distilled water, so water moves in by osmosis. The cell swells and can burst.',
    },
  ];
  const quiz = $('quiz'), tabs = $('quizTabs'), options = $('quizOptions'), note = $('quizNote'), check = $('quizCheck'), korah = $('tryKorah');
  let current = 0, solved = false;

  function mood(n) {
    const src = `logo-images/newlogo${n}.png`;
    if (korah.getAttribute('src') === src) return;
    korah.src = src;
    korah.classList.remove('is-new');
    void korah.offsetWidth; // restarts the entrance
    korah.classList.add('is-new');
  }

  function show(i) {
    const q = questions[i];
    current = i;
    solved = false;
    [...tabs.children].forEach((tab, n) => tab.setAttribute('aria-pressed', String(n === i)));
    $('quizPrompt').innerHTML = q.prompt;
    options.innerHTML = q.options.map((text, n) => `<label class="ln-option"><input type="radio" name="answer" value="${n}"/><b>${'ABCD'[n]}</b>${text}</label>`).join('');
    note.innerHTML = '';
    check.textContent = 'Check answer';
    check.disabled = true;
    mood(11);
  }

  function mark(label, tone, icon) {
    label.classList.add(tone);
    label.querySelector('b').innerHTML = `<span class="material-icons-round" aria-hidden="true">${icon}</span>`;
  }

  tabs.innerHTML = questions.map((q) => `<button class="k-chip ${q.tone}" type="button">${q.subject}</button>`).join('');
  tabs.addEventListener('click', (e) => {
    const i = [...tabs.children].indexOf(e.target.closest('button'));
    if (i >= 0) show(i);
  });
  options.addEventListener('change', () => { check.disabled = false; });

  quiz.addEventListener('submit', (e) => {
    e.preventDefault();
    if (solved) {
      if (current + 1 < questions.length) show(current + 1);
      else window.KorahTransitions.go('sat/index.html');
      return;
    }
    const input = options.querySelector('input:checked');
    const label = input.parentElement;
    const q = questions[current];
    if (Number(input.value) === q.answer) {
      solved = true;
      mark(label, 'k-green', 'check');
      options.querySelectorAll('input').forEach((el) => { el.disabled = true; });
      note.innerHTML = `<strong>Correct.</strong> ${q.why}`;
      check.textContent = current + 1 < questions.length ? 'Next question' : 'Open the question bank';
      mood(3);
    } else {
      mark(label, 'k-red', 'close');
      input.checked = false;
      input.disabled = true;
      check.disabled = true;
      note.innerHTML = `<strong>Not quite.</strong> ${q.hint}`;
      mood(5);
    }
  });
  show(0);
  */
}());
