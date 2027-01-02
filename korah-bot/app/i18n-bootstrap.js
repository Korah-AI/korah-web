(function () {
  'use strict';

  const scriptUrl = document.currentScript?.src;
  if (!scriptUrl) return;
  const base = new URL('../', scriptUrl).href.replace(/\/$/, '');

  function loadScript(path) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `${base}/${path}`;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = `${base}/app/i18n.css`;
  document.head.appendChild(style);

  loadScript('app/i18n/en.js')
    .then(() => loadScript('app/i18n/es.js'))
    .then(() => loadScript('app/i18n.js'))
    .then(() => {
      const label = document.createElement('label');
      label.className = 'korah-locale-control korah-locale-floating';
      const description = document.createElement('span');
      description.className = 'korah-locale-visually-hidden';
      description.dataset.i18n = 'shared.language';
      description.textContent = 'Language';
      const select = document.createElement('select');
      select.className = 'korah-locale-select';
      select.dataset.korahLocaleSelector = '';
      select.dataset.i18nAriaLabel = 'shared.language';
      select.setAttribute('aria-label', 'Language');
      [['en', 'English'], ['es', 'Espa\u00f1ol']].forEach(([value, text]) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        select.appendChild(option);
      });
      label.append(description, select);
      const actions = document.querySelector('#navbar .justify-self-end');
      const appButton = actions?.querySelector('.ln-btn-primary');
      let floating = true;

      function place() {
        if (actions && appButton && window.innerWidth >= 1440) {
          label.classList.remove('korah-locale-floating');
          label.classList.add('korah-locale-nav');
          actions.insertBefore(label, appButton);
          floating = false;
          return;
        }

        if (!floating || label.parentElement !== document.body) {
          label.classList.remove('korah-locale-nav');
          label.classList.add('korah-locale-floating');
          document.body.appendChild(label);
          floating = true;
        }

        const bounds = label.getBoundingClientRect();
        const margin = 12;
        const corners = [
          { x: margin, y: margin },
          { x: window.innerWidth - bounds.width - margin, y: margin },
          { x: margin, y: window.innerHeight - bounds.height - margin },
          { x: window.innerWidth - bounds.width - margin, y: window.innerHeight - bounds.height - margin }
        ];
        const obstacles = [...document.querySelectorAll('a[href], button, input, select, textarea, [role="button"], [role="banner"], nav, header, h1, h2, h3, p, label')]
          .filter((element) => !label.contains(element) && element.getClientRects().length)
          .map((element) => element.getBoundingClientRect())
          .filter((rect) => rect.width && rect.height);
        const score = ({ x, y }) => obstacles.reduce((total, rect) => {
          const width = Math.max(0, Math.min(x + bounds.width, rect.right) - Math.max(x, rect.left));
          const height = Math.max(0, Math.min(y + bounds.height, rect.bottom) - Math.max(y, rect.top));
          return total + width * height;
        }, 0);
        const best = corners.reduce((winner, candidate) => score(candidate) < score(winner) ? candidate : winner);
        label.style.left = `${Math.max(margin, best.x)}px`;
        label.style.right = 'auto';
        label.style.top = `${Math.max(margin, best.y)}px`;
      }

      place();
      window.addEventListener('resize', place);
      window.addEventListener('scroll', place, true);
      window.KorahLocale.apply(label);
    })
    .catch((error) => console.error('[Korah locale] Could not load localization', error));
})();
