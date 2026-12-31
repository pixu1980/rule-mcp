# Meter Guide

> **Scope:** Scalar measurements within a known range | **WCAG:** 1.3.1, 1.4.11, 4.1.2

| APG pattern | Native first | Verdict     |
| ----------- | ------------ | ----------- |
| Meter       | `<meter>`    | native only |

## Native first

Use `<meter>` for a scalar measurement inside a known range, such as disk usage,
a score or a temperature. Give it an accessible name with `<label for>` or
`aria-labelledby`, include fallback text between the tags, and set `value`,
`min`, `max`, `low`, `high` and `optimum` so the browser can expose the range
and the preferred zone.

Use `<progress>` for task completion, not `<meter>`. A meter is not interactive:
if the user can change the value, use a slider or a number input instead.

## Keyboard contract

A meter is not focusable and has no keyboard interaction. It must not trap Tab
or appear as a control. If an application needs an adjustable value, it is not
a meter and must use an interactive control with its own keyboard contract.

## ARIA state table

| Attribute / element      | Use                                                                              |
| ------------------------ | -------------------------------------------------------------------------------- |
| `<meter>`                | Native role and value mapping; do not replace it with a styled `div`             |
| `value`, `min`, `max`    | The current value and the range bounds; keep `value` between them                |
| `low`, `high`, `optimum` | The thresholds and preferred zone the browser uses to convey goodness or warning |
| `<label for>`            | Visible label naming the measurement                                             |
| `aria-labelledby`        | Name from visible text when a separate `<label>` would duplicate it              |
| `aria-describedby`       | Optional context or explanation; do not hide the value only in a tooltip         |

Do not add `role="meter"` to a custom element when a native `<meter>` works.
If a custom visualization mirrors the measurement, give the text value in the
DOM as well so the information is not carried by the bar or color alone.

## Failure modes

- A styled `div` bar carries no role, no value and no range.
- The bar uses color alone to signal good, warning or danger.
- The visible value is missing, so a screen reader user cannot compare it with
  the label or the threshold.
- A task progress indicator uses `<meter>`; task progress belongs to `<progress>`.
- `value` is outside `min` or `max`, or every threshold is left unset so the
  measurement has no preferred zone.
- A meter is made focusable and clickable; it is display-only.

## Manual test

Read the meter with a screen reader and confirm it announces the accessible
name, value, minimum and maximum, and that low, high and optimum states make
sense. Check the text value is visible and contrast meets the non-text ratio
(3:1) against adjacent colors. Automation cannot verify that the chosen range
and optimum describe the user's real situation.
