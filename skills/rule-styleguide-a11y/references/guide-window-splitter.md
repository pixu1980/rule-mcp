# Window Splitter Guide

> **Scope:** Resizable panes and split layouts | **WCAG:** 2.1.1, 2.4.3, 2.5.8, 4.1.2

| APG pattern     | Native first                                              | Verdict     |
| --------------- | --------------------------------------------------------- | ----------- |
| Window splitter | `<input type="range">` between panes, or the ARIA pattern | ARIA needed |

## Native first

When one pane resizes against another, a native `<input type="range">` in the
splitter bar can expose the size as a value with a visible label. Use the APG
window splitter pattern when the divider must control panes directly and a
native range input cannot express the layout. A splitter is a separator with a
value, not a decorative drag handle.

## Keyboard contract

| Key                   | Action                                                             |
| --------------------- | ------------------------------------------------------------------ |
| Left/Right or Up/Down | Move the splitter within its range according to its orientation    |
| Home / End            | Move to the minimum or maximum size                                |
| Enter / Space         | Collapse or restore the pane when the splitter supports collapsing |
| Tab                   | Moves to the splitter as one stop; Tab again leaves it             |

Keep the splitter in the tab order as one control. Arrow keys adjust the pane
by a predictable step, and the pane's new size is exposed as a value with its
minimum and maximum.

## ARIA state table

| Attribute                         | Use                                                                                |
| --------------------------------- | ---------------------------------------------------------------------------------- |
| `role="separator"`                | Marks the divider as a widget when it is focusable and adjustable                  |
| `aria-valuenow`                   | Current position or size of the splitter; update it after every move               |
| `aria-valuemin` / `aria-valuemax` | The allowed range; keep them in the same unit as the value                         |
| `aria-orientation`                | Set `"horizontal"` or `"vertical"` when the separator's orientation is not implied |
| `aria-controls`                   | Points at the pane or region that changes size                                     |
| `aria-label` / `aria-labelledby`  | Names the splitter, for example "Resize navigation pane"                           |

If the splitter can collapse a pane, expose the collapsed state with
`aria-expanded` and restore the previous size when it expands.

## Failure modes

- A plain `div` drag handle has no role, no value, no keyboard handling and no
  focus indicator.
- The splitter is pointer-only: dragging changes pane width but arrow keys do
  nothing.
- The splitter is never in the tab order, or every pane has duplicate tab stops
  that make the layout a trap.
- `aria-valuenow` is missing or stays at its initial value while the pane moves.
- A collapse action removes the focused splitter and focus falls to the body.
- The minimum pane size lets content disappear, collide or overflow.

## Manual test

Resize both panes with the keyboard only, check focus stays on the splitter and
its visible focus ring is never obscured, and confirm the screen reader
announces the splitter name, current value, minimum and maximum after each move.
Try collapsing and restoring the pane and verify focus survives. Automation
cannot verify that the chosen minimum size keeps the content usable.
