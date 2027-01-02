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
      [['en', 'English'], ['es', 'Español']].forEach(([value, text]) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        select.appendChild(option);
      });
      label.append(description, select);
      document.body.appendChild(label);
      window.KorahLocale.apply(label);
    })
    .catch((error) => console.error('[Korah locale] Could not load localization', error));
})();
