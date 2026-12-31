# Carousels & Sliders Guide

> **Scope:** Sliding Content | **WCAG:** 2.1.1, 2.2.2, 2.3.1, 4.1.2

| APG pattern        | Native first                                                      | Verdict     |
| ------------------ | ----------------------------------------------------------------- | ----------- |
| Carousel           | scroll-snap + buttons, no `aria-roledescription`                  | native only |
| Slider             | `<input type="range">`                                            | native only |
| Slider multi-thumb | two range inputs, or the ARIA pattern when the rail is the design | ARIA needed |

## Core Rules

1. **Pause Control:** Auto-playing carousels MUST have a mechanism to pause/stop.
2. **Buttons:** Previous/Next buttons MUST be `<button>` elements with `aria-label`.
3. **Hidden Slides:** Slides not visible MUST have `aria-hidden="true"` and `tabindex="-1"` so keyboard users do not focus off-screen content.
4. **Motion:** Respect `@media (prefers-reduced-motion)` - disable auto-play when user prefers reduced motion.

## Example

```html
<div role="region" aria-label="Featured articles" aria-roledescription="carousel">
  <button aria-label="Previous slide" aria-controls="carousel-slides">‹</button>
  <div id="carousel-slides">
    <div role="group" aria-roledescription="slide" aria-label="1 of 3">
      <img src="slide1.jpg" alt="Description" />
    </div>
    <div role="group" aria-roledescription="slide" aria-label="2 of 3" hidden aria-hidden="true">...</div>
  </div>
  <button aria-label="Next slide" aria-controls="carousel-slides">›</button>
  <button aria-label="Pause auto-rotation">⏸</button>
</div>
```

## Keyboard interactions

| Key           | Action                        |
| :------------ | :---------------------------- |
| Tab           | Navigate to carousel controls |
| Enter / Space | Activate button               |

## Slider (Multi-Thumb)

A multi-thumb slider sets more than one value on the same rail, such as a price
range or a start and end time. Use two native `<input type="range">` controls
when each thumb is an independent value; their labels, keyboard support and
value announcements come for free. When the shared rail is the design, follow
the APG Slider (Multi-Thumb) pattern instead.

### Keyboard contract

| Key                 | Action                                                          |
| ------------------- | --------------------------------------------------------------- |
| Tab / Shift+Tab     | Move focus between thumbs; each thumb is its own stop           |
| Right/Up, Left/Down | Increase or decrease the focused thumb within its allowed range |
| Home / End          | Move the focused thumb to its minimum or maximum                |
| PageUp / PageDown   | Move by a larger step where the design defines one              |

Each thumb is constrained by its neighbors: the lower thumb cannot cross the
upper thumb, and the upper thumb cannot drop below the lower one. Both thumbs
must expose their own value, label and limits. A pointer drag must have a
keyboard equivalent for every value in the range.

### ARIA state table

| Attribute                         | Use                                                                                |
| --------------------------------- | ---------------------------------------------------------------------------------- |
| `role="slider"`                   | Applied to each thumb, not to the rail container                                   |
| `aria-valuenow`                   | Current value of that thumb; update on every change                                |
| `aria-valuemin` / `aria-valuemax` | That thumb's bounds; update when the neighbor changes the available range          |
| `aria-valuetext`                  | Human-readable value such as "60 degrees" when the number alone is unclear         |
| `aria-labelledby`                 | Names each thumb separately, for example "Minimum price" and "Maximum price"       |
| `tabindex="0"`                    | Each thumb stays keyboard reachable; do not make the rail itself the only tab stop |

### Failure modes

- Both thumbs share one label, so a screen reader cannot tell which value it is
  changing.
- Arrow keys move only the first thumb, or both thumbs cross each other.
- The minimum and maximum values are dragged into a state the code rejects
  silently.
- Values update visually while `aria-valuenow` stays stale.
- The range is drag-only and offers no keyboard or simple pointer alternative.

### Manual test

Tab to each thumb and change it with arrows, Home and End; confirm the screen
reader announces the thumb name and updated value, and that neither thumb can
cross the other. Check the visual track shows both positions and that focus is
visible on the active thumb. Automation cannot verify that the two labels make
the range's meaning clear.
