// Shared behavior (docs/UX.md). Replaces the browser's "Please fill out this field" bubble on every page (docs/UX.md, "Field alerts").
(function () {
  // --ui-scale for ux.css: this window against a full-size one on a 13-inch MacBook (1470 x 920).
  // Outer size, not inner, so zooming the browser in still makes things bigger.
  const scaleUi = () => {
    if (!window.outerWidth) return; // tab opened in the background; resize fires once it is shown
    document.documentElement.style.setProperty('--ui-scale', Math.min(outerWidth / 1470, outerHeight / 920));
  };
  scaleUi();
  addEventListener('resize', scaleUi);

  let dismiss = () => {};

  function message(field) {
    const v = field.validity;
    if (v.valueMissing) return 'Fill this in to go on.';
    if (v.typeMismatch && field.type === 'email') return 'Enter a full email address.';
    if (v.tooShort) return `Use at least ${field.minLength} characters.`;
    return field.validationMessage;
  }

  function show(field) {
    dismiss();
    const tip = document.createElement('div');
    tip.className = 'field-alert';
    tip.id = 'field-alert';
    tip.popover = 'manual';
    tip.setAttribute('role', 'alert');
    tip.textContent = message(field);
    // Inside an open dialog, so it is not shut out with the rest of the page.
    (field.closest('dialog') || document.body).append(tip);
    field.setAttribute('aria-describedby', tip.id);
    field.setAttribute('data-invalid', '');
    field.focus({ preventScroll: true });
    field.scrollIntoView({ block: 'nearest' });
    tip.showPopover();

    // Follows the field while the page scrolls or a step slides into place.
    let frame = 0;
    const place = () => {
      if (!field.isConnected || (field.checkVisibility && !field.checkVisibility())) return dismiss();
      const r = field.getBoundingClientRect();
      const above = r.bottom + 8 + tip.offsetHeight > innerHeight;
      tip.toggleAttribute('data-above', above);
      tip.style.top = `${above ? r.top - 8 - tip.offsetHeight : r.bottom + 8}px`;
      tip.style.left = `${Math.max(16, Math.min(r.left, innerWidth - tip.offsetWidth - 16))}px`;
      frame = requestAnimationFrame(place);
    };

    const done = new AbortController();
    dismiss = () => {
      dismiss = () => {};
      done.abort();
      cancelAnimationFrame(frame);
      field.removeAttribute('aria-describedby');
      field.removeAttribute('data-invalid');
      tip.removeAttribute('id');
      tip.hidePopover();
      Promise.allSettled(tip.getAnimations().map((a) => a.finished)).then(() => tip.remove());
    };
    place();

    const on = { signal: done.signal };
    field.addEventListener('input', () => dismiss(), on);
    field.addEventListener('blur', () => dismiss(), on);
    field.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault(); // Escape closes this first, not the form around it
      dismiss();
    }, on);
  }

  // Intro carousels take the height of the slide in view, and ux.css eases between them.
  const tracks = '.kintro-slides, .cm-intro-slides, .potd-intro-slides, .cp-intro-slides, .feature-intro-slides, .onboard-slides';
  document.querySelectorAll(tracks).forEach((track) => {
    const fit = () => {
      const slide = track.querySelector(':scope > .is-active, :scope > .active');
      if (slide && slide.offsetHeight) track.style.height = `${slide.offsetHeight}px`;
    };
    const resized = new ResizeObserver(fit);
    const switched = new MutationObserver(fit);
    for (const slide of track.children) {
      resized.observe(slide);
      switched.observe(slide, { attributes: true, attributeFilter: ['class'] });
    }
  });

  if (!HTMLElement.prototype.showPopover) return; // older browsers keep the native bubble

  let pending = false;
  document.addEventListener('invalid', (e) => {
    e.preventDefault();
    if (pending) return; // a form reports every wrong field, and the first one is enough
    pending = true;
    const field = e.target;
    // After the page has reacted, such as a wizard turning back to the field's step.
    setTimeout(() => {
      pending = false;
      show(field);
    });
  }, true);
})();
