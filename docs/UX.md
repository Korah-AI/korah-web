# UX guide

How new UI in Korah should move and feel. Read this before adding or changing anything on screen.
Colors, page shell and components are in [`UI-DESIGN-SYSTEM.md`](UI-DESIGN-SYSTEM.md). This file
covers motion, floating surfaces and behavior. Adapted from the Selenium Studios UX guide.

The shared code is [`korah-bot/app/ux.css`](../korah-bot/app/ux.css) and
[`ux.js`](../korah-bot/app/ux.js), linked before `</head>` on every page. A new page links both.

When this file and the code disagree, the code wins: fix this file. The exception is a part marked
**Not built yet**: there the file wins, and new UI follows it.

## Rules

| Do | Don't |
| --- | --- |
| Roll things out from the edge they belong to | Fade-and-hop something into place |
| Give a surface an exit as considered as its entrance | Remove it the moment it is dismissed |
| Ease with a long, soft tail | Use `linear` or the browser's default `ease` on movement |
| Let the page settle, then bring in anything unprompted | Animate a hint in during first paint |
| Reuse an existing surface (toast, modal, panel) | Invent a new callout style |
| Keep it flat and quiet | Add a status dot, gradient fill or glow to draw attention |
| Draw one border around a button and its dropdown | Float the dropdown below as a second box |

## Tokens

Defined in `ux.css`. Use the token, not the raw value.

| Token | Value | For |
| --- | --- | --- |
| `--ux-ease` | `cubic-bezier(0.22, 1, 0.36, 1)` | Things that arrive or respond |
| `--ux-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Things that open and close |
| `--ux-spring` | `cubic-bezier(0.3, 1.45, 0.4, 1)` | Unprompted notices only |
| `--ux-fast` | 160ms | Hover, press, color |
| `--ux-open` | 280ms | Menus, modals |
| `--ux-roll` | 440ms | Forms and tall panels |
| `--ux-accent` | `#60a5fa`, light `#1d4ed8` | Focus ring, selection |
| `--ux-glass` | `#121212` at 92%, light white at 94% | Floating surfaces |
| `--ux-rim` | blue-tinted gradient | The hairline on glass |

## Buttons

Tone fills and sizes are in the design system. Every `button` presses to `scale(.97)` and eases its
colors over `--ux-fast` without extra CSS. Hover scales, never translates.

## Motion

| Situation | Pattern |
| --- | --- |
| Content that opens under a button | [Reveal](#reveal) |
| `<details>` | Automatic |
| Anything a button drops down | [Clip roll](#clip-roll) |
| Small confirmation or question | [Modal](#modals) |
| Unprompted notice | [Spring toast](#spring-toast) |
| Intro dialog | [Unroll](#unroll-and-carousel) |
| Panel opened by a floating button | [Grow from the button](#not-built-yet) |
| Slides in an intro carousel | [Track slide](#unroll-and-carousel) |
| Steps in a wizard | Side slide, `WIZARD-UI-PATTERNS.md` |

### Reveal

Content grows from zero height and pushes the page down. Toggle `inert`; the roll runs both ways.

```html
<div class="ux-reveal" inert><div>
  <form>...</form>
</div></div>
```

Set space above it with `--gap`, not a margin on the child, so the space rolls too.

### Clip roll

The menu is already in place and a clip uncovers it from the edge at its trigger. Used by
`.sat-filter-menu`, `.create-study-dropdown`, `.mode-dropdown`, `.mood-dropdown`, `.more-dropdown-menu`,
`.settings-select-menu` and the vocab menus.

```css
.x-menu {
  display: none; clip-path: inset(0 0 100% round 14px);   /* opens up: inset(100% 0 0 round 14px) */
  transition: clip-path var(--ux-open) var(--ux-ease-in-out), display var(--ux-open) allow-discrete;
}
.x-dd.is-open .x-menu { display: flex; clip-path: inset(-64px round 14px); }  /* negative so the shadow shows */
@starting-style { .x-dd.is-open .x-menu { clip-path: inset(0 0 100% round 14px); } }
```

Toggle a class. Never set `style.display` from JS, which skips the exit.

### Modals

`.delete-modal`, `.goal-modal` and `.settings-modal` fade over `--ux-open` with their card rising
8px from `scale(.98)`, and leave the same way. The sidebar's `#settings-modal` and `#logout-modal`
instead unroll upward over 900ms and roll back down in 460ms. Open and close them with `.show`. Never `alert()` or
`confirm()`.

### Spring toast

For anything that appears without being asked for. `.k-toast` rises out of a soft blur and
overshoots a little, then leaves fast without the overshoot. Add `.show` or `.is-visible` to an
element that stays mounted. Wait about 700ms after page load before adding it.

### Unroll and carousel

The six intro carousels unroll upward from the bottom edge over 900ms and roll back in 460ms. Their
slides sit on one track (800ms), and the title then body follow in. The box eases to the height of
the slide in view (`ux.js`). All are keyed on the class names, so a carousel script only has to move `.is-active` between slides. A new carousel
adds its `-slides`, `-slide`, `-title`, `-desc` and `-content` classes to those lists.

### Field alerts

The browser's "Please fill out this field" bubble is never shown. `ux.js` replaces it: keep using
`required`, `setCustomValidity` and `reportValidity`, and the message rolls out from the field.

## Glass

Floating surfaces (toasts, modals, field alerts) have a hairline that catches light at two opposite
corners. Add `.ux-glass` for the rim on a new one, with its own background and radius. Cards that
are part of the page are not glass: they stay `--sf` with a `--bd` border.

## Errors and empty states

Say what failed next to the thing that failed, with `role="alert"`, and offer the way on.
Success that needs saying uses `role="status"`.

A list with nothing in it says what is missing and what to do next. Show it only once loading has
finished without an error. Show loading placeholders after 120ms so a fast load does not flash.

## Words

Plain and short. Say what to do. Name buttons as they appear on screen. No marketing tone, no
filler, no em dashes.

## Accessibility

- `ux.css` cuts every transition and animation to 1ms under `prefers-reduced-motion`. Canvas and
  video ignore CSS, so check it in JS with `matchMedia("(prefers-reduced-motion: reduce)")`.
- Hidden but mounted surfaces get `inert`.
- Use `<dialog>` with `showModal()` for new modals.
- Keep the focus ring. `--ux-accent` is for focus, selection and data, not decoration.

## Not built yet

New UI follows these. Existing UI has not been moved over.

- **One border for dropdowns.** The button and its menu share one outline: no gap, no line between,
  same border, background and radius. The button keeps its open shape until the menu has closed.
- **Grow from the button.** A panel expands out of its button's outline and shrinks back into it,
  by animating `width`, `height` and `border-radius`.
- **Wizard on a track.** Steps sit side by side and the surface eases to each step's height. Today
  the old step slides out before the next slides in.

## Checklist

- [ ] Uses tokens and an existing surface.
- [ ] A dropdown shares its button's border.
- [ ] Arrives by rolling, sliding or springing.
- [ ] Has an exit animation, and stays mounted for it.
- [ ] Nothing unprompted moves before the page has settled.
- [ ] Works with reduced motion and the keyboard.
- [ ] Checked at phone width, in dark and light.
- [ ] Watched in a real browser. Screenshots do not show how it feels.
