(function () {
  'use strict';

  const storageKey = 'korah.locale';
  const messages = window.KorahLocaleMessages || {};
  const dynamicValues = new WeakMap();
  const englishKeyByText = new Map();
  const spanishKeyByText = new Map();
  let activeLocale = 'en';
  const normalizeText = (value) => value.trim().replace(/\s+/g, ' ');

  Object.keys(messages.en || {}).forEach((key) => {
    const text = messages.en[key];
    if (typeof text === 'string' && !englishKeyByText.has(normalizeText(text))) englishKeyByText.set(normalizeText(text), key);
  });
  Object.keys(messages.es || {}).forEach((key) => {
    const text = messages.es[key];
    if (typeof text === 'string' && !spanishKeyByText.has(normalizeText(text))) spanishKeyByText.set(normalizeText(text), key);
  });

  function supportedLocale(value) {
    if (typeof value !== 'string') return null;
    let normalized = value.trim().replace(/_/g, '-');
    if (typeof Intl !== 'undefined' && typeof Intl.getCanonicalLocales === 'function') {
      try {
        normalized = Intl.getCanonicalLocales(normalized)[0];
      } catch (_) {
        return null;
      }
    } else if (!/^(?:en|es)(?:-[a-z0-9]{1,8})*$/i.test(normalized)) {
      return null;
    }
    normalized = normalized.toLowerCase();
    if (normalized === 'en' || normalized.startsWith('en-')) return 'en';
    if (normalized === 'es' || normalized.startsWith('es-')) return 'es';
    return null;
  }

  function readSavedLocale() {
    try {
      return window.localStorage.getItem(storageKey);
    } catch (_) {
      return null;
    }
  }

  function initialLocale() {
    const saved = readSavedLocale();
    if (saved !== null) return supportedLocale(saved) || 'en';

    const preferred = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages[0]
      : navigator.language;
    return supportedLocale(preferred) || 'en';
  }

  function interpolate(message, values) {
    if (!values) return message;
    return message.replace(/\{\{\s*([\w]+)\s*\}\}/g, function (match, name) {
      return Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : match;
    });
  }

  function translate(key, values) {
    const message = messages[activeLocale]?.[key] ?? messages.en?.[key];
    if (message === undefined) {
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        console.warn('[Korah i18n] Missing translation key:', key);
      }
      return key;
    }
    return interpolate(message, values);
  }

  function legacyKeyFor(value) {
    if (typeof value !== 'string') return null;
    const source = normalizeText(value);
    return englishKeyByText.get(source) || spanishKeyByText.get(source) || null;
  }

  function applyKnownText(root) {
    const target = root || document;
    const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || parent.closest('script, style, textarea, option, [data-korah-locale-selector], [contenteditable="true"], .gl-ch, .gl-word, .sat-question-stem, #questionParagraph, .question-content, .sat-answer-choice, .ap-choice-text, .sat-feedback-body, .explain-cb-body, [data-user-content]')) continue;
      const value = node.nodeValue.trim();
      const totalCount = value.match(/^(\d+)\s+total$/i);
      if (totalCount) {
        const translatedCount = translate('common.totalCount', { count: totalCount[1] });
        if (translatedCount !== value) node.nodeValue = node.nodeValue.replace(value, translatedCount);
        continue;
      }
      const key = legacyKeyFor(value);
      if (!key || !value) continue;
      const translated = translate(key);
      if (translated !== value) node.nodeValue = node.nodeValue.replace(value, translated);
    }

    elementsWithin(target, '*').forEach((element) => {
      ['placeholder', 'title', 'aria-label', 'alt'].forEach((attribute) => {
        if (element.hasAttribute('data-i18n-' + attribute)) return;
        const value = element.getAttribute(attribute);
        const key = legacyKeyFor(value);
        if (key) element.setAttribute(attribute, translate(key));
      });
    });
  }

  function elementsWithin(root, selector) {
    const elements = [];
    if (root.nodeType === Node.ELEMENT_NODE && root.matches(selector)) elements.push(root);
    if (typeof root.querySelectorAll === 'function') elements.push(...root.querySelectorAll(selector));
    return elements;
  }

  const sidebarLabels = Object.freeze({
    'Home': 'sidebar.home', 'AP Hub': 'sidebar.apHub', 'Ask Korah Tutor': 'sidebar.askTutor',
    'Problem of the Day': 'sidebar.problemOfTheDay', 'Practice': 'sidebar.practice',
    'Question Bank': 'sidebar.questionBank', 'Latest Questions': 'sidebar.latestQuestions',
    'Tailored Practice': 'sidebar.tailoredPractice', 'Practice Rush': 'sidebar.practiceRush',
    'Study': 'sidebar.study', 'Practice Tests': 'sidebar.practiceTests', 'Dashboard': 'sidebar.dashboard',
    'Vocab': 'sidebar.vocab', 'Tools': 'sidebar.tools', 'Desmos Chat': 'sidebar.desmosChat',
    'Study Plan': 'sidebar.studyPlan', 'AP practice': 'sidebar.apPractice',
    'FRQ Practice': 'sidebar.frqPractice', 'Mock Exams': 'sidebar.mockExams',
    'AP Progress': 'sidebar.apProgress', 'College prep': 'sidebar.collegePrep',
    'Essays': 'sidebar.essays', 'College Match': 'sidebar.collegeMatch', 'SAT': 'sidebar.sat',
    'AP': 'sidebar.ap', 'College Prep': 'sidebar.collegePrepTab', 'Recent chats': 'sidebar.recentChats',
    'Korah navigation': 'sidebar.navigation', 'Section': 'sidebar.section',
    'Korah AI home': 'sidebar.korahHome', 'Toggle theme': 'sidebar.toggleTheme',
    'Log out': 'sidebar.logOut', 'Settings': 'sidebar.settings',
    'Select all': 'sidebar.selectAll', 'Deselect all': 'sidebar.deselectAll',
    'Delete selected': 'sidebar.deleteSelected'
  });

  function localizeSidebarElement(element) {
    if (!element || typeof element.closest !== 'function') return;
    const safeRegion = element.closest?.('.ksb-label, .ksb-nav, .ksb-tab, .ksb-icon-btn, .select-bar-btn, .select-bar-count, .ksb nav[aria-label], .ksb a[aria-label], #settings-btn, #logout-btn');
    if (!safeRegion) return;
    const walker = document.createTreeWalker(safeRegion, NodeFilter.SHOW_TEXT);
    let textNode;
    while ((textNode = walker.nextNode())) {
      const value = textNode.nodeValue.trim();
      const selectionCount = value.match(/^(\d+)\s+(?:selected|seleccionados?)$/);
      if (selectionCount) {
        const count = Number(selectionCount[1]);
        const key = count === 1 ? 'sidebar.oneSelected' : 'sidebar.selected';
        const translated = translate(key, { count: count });
        if (translated !== value) textNode.nodeValue = textNode.nodeValue.replace(value, translated);
        continue;
      }
      const entry = Object.entries(sidebarLabels).find(function ([source, messageKey]) {
        return value === source || value === messages.es?.[messageKey];
      });
      if (entry) {
        const translated = translate(entry[1]);
        if (translated !== value) textNode.nodeValue = textNode.nodeValue.replace(value, translated);
      }
    }

    ['aria-label', 'title'].forEach(function (attribute) {
      const value = safeRegion.getAttribute(attribute);
      const entry = Object.entries(sidebarLabels).find(function ([source, messageKey]) {
        return value === source || value === messages.es?.[messageKey];
      });
      if (entry) safeRegion.setAttribute(attribute, translate(entry[1]));
    });
  }

  function applySidebar(root) {
    const target = root || document;
    if (target.nodeType === Node.ELEMENT_NODE) localizeSidebarElement(target);
    if (typeof target.querySelectorAll === 'function') {
      target.querySelectorAll('.ksb-label, .ksb-nav, .ksb-tab, .ksb-icon-btn, .select-bar-btn, .select-bar-count, .ksb nav[aria-label], .ksb a[aria-label], #settings-btn, #logout-btn')
        .forEach(localizeSidebarElement);
    }
  }

  function apply(root) {
    const target = root || document;
    document.documentElement.lang = activeLocale;

    elementsWithin(target, '[data-i18n]').forEach(function (element) {
      element.textContent = translate(element.dataset.i18n, dynamicValues.get(element));
    });

    ['placeholder', 'title', 'aria-label', 'alt'].forEach(function (attribute) {
      const marker = 'data-i18n-' + attribute;
      elementsWithin(target, '[' + marker + ']').forEach(function (element) {
        element.setAttribute(attribute, translate(element.getAttribute(marker)));
      });
    });

    elementsWithin(target, '[data-korah-locale-selector]').forEach(function (select) {
      select.value = activeLocale;
    });
    applyKnownText(target);
    applySidebar(target);
  }

  function setText(element, key, values) {
    if (!element) return;
    element.setAttribute('data-i18n', key);
    if (values) dynamicValues.set(element, values);
    else dynamicValues.delete(element);
    apply(element);
  }

  function setLocale(value, persist) {
    activeLocale = supportedLocale(value) || 'en';
    if (persist !== false) {
      try {
        window.localStorage.setItem(storageKey, activeLocale);
      } catch (_) {
        // Language switching still works for the current page without storage.
      }
    }

    apply(document);
    document.dispatchEvent(new CustomEvent('korah:localechange', {
      detail: { locale: activeLocale }
    }));
  }

  activeLocale = initialLocale();
  window.KorahLocale = Object.freeze({
    get locale() { return activeLocale; },
    t: translate,
    apply: apply,
    setText: setText,
    setLocale: setLocale
  });

  document.addEventListener('change', function (event) {
    if (event.target.matches('[data-korah-locale-selector]')) {
      setLocale(event.target.value);
    }
  });

  apply(document);
  document.dispatchEvent(new CustomEvent('korah:localechange', {
    detail: { locale: activeLocale }
  }));

  if (typeof MutationObserver === 'function' && document.body) {
    const observer = new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(function (node) {
          if (node.nodeType === Node.ELEMENT_NODE) apply(node);
          else if (node.nodeType === Node.TEXT_NODE) {
            applyKnownText(node.parentElement);
            localizeSidebarElement(node.parentElement);
          }
        });
        if (record.type === 'characterData') {
          applyKnownText(record.target.parentElement);
          localizeSidebarElement(record.target.parentElement);
        }
      });
    });
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
  }
})();
