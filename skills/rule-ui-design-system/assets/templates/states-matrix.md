# Component states matrix

Every interactive control covers the states that apply to it. Use semantic
attributes and ARIA state, never classes or inline styles; the selector is an
element, `[data-part]` or attribute selector.

| State          | Selector / attribute                                        | Behavior and content                                                         | Accessibility note                                                       |
| -------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Default        | `button`, `[data-part="action"]`                            | Rest state with the primary or quiet emphasis decided by the component token | Text contrast meets WCAG 2.2 AA (1.4.3)                                  |
| Hover          | `:hover`                                                    | Pointer affordance; the control remains operable by keyboard                 | Not the only signal of availability (1.4.1)                              |
| Focus-visible  | `:focus-visible`                                            | Visible focus ring with contrast against the surrounding surface             | `rule-styleguide-a11y` owns `a11y-focus-visible`; do not restyle it away |
| Active         | `:active`, `[aria-pressed="true"]`, `[data-state="active"]` | Pressed or selected feedback that also changes shape or text                 | State survives grayscale (1.4.1)                                         |
| Disabled       | `disabled`, `[aria-disabled="true"]`                        | Explains the reason when it is not obvious; no opacity-only cue              | Removed from tab order only with `disabled`; explain with help text      |
| Loading        | `[aria-busy="true"]`, `[data-state="loading"]`              | Keeps layout stable, announces progress, prevents duplicate submission       | Status message via `role="status"` (4.1.3)                               |
| Empty          | `[data-state="empty"]`                                      | States what is missing and gives the next action                             | Not color alone; meaningful heading or text                              |
| Error          | `[aria-invalid="true"]`, `aria-describedby`, `role="alert"` | Labels the field, explains the fix, keeps the entered value                  | Error identified in text (3.3.1) and labeled (3.3.2)                     |
| Success        | `[data-state="success"]`, `role="status"`                   | Confirms the outcome and what happens next                                   | Status announced without moving focus unexpectedly (4.1.3)               |
| Reduced motion | `@media (prefers-reduced-motion: reduce)`                   | Removes or replaces animation and transition; content stays                  | Animation from interactions is optional (2.3.3)                          |
