# Pass 1 accessibility criteria report: orders panel fixture

Sample run of the skill's Pass 1 criteria report over `index.html` and
`fixture.css` with `checkCode("rule-styleguide-a11y", ...)`. All 12 a11y
guardrails passed on both files; the matrix states render in the fixture. A
criterion with no measurement or guardrail is marked `not tested`.

| Criterion                               | Outcome    | Evidence                                                                           |
| --------------------------------------- | ---------- | ---------------------------------------------------------------------------------- |
| 1.4.3 Contrast (Minimum), AA            | not tested | No measured contrast ratio in this fixture run.                                    |
| 2.4.7 Focus Visible, AA                 | pass       | `a11y-focus-visible` passed; `:focus-visible` outline rule uses `--color-primary`. |
| 2.4.11 Focus Not Obscured (Minimum), AA | not tested | No overlay or sticky element was exercised.                                        |
| 2.5.8 Target Size (Minimum), AA         | not tested | Button padding comes from a token; no pointer target size was measured.            |
| 2.1.1 Keyboard, A                       | not tested | Native buttons and inputs only; no keyboard pass was run in the fixture.           |
| 4.1.2 Name, Role, Value, A              | pass       | `a11y-button-name` and `a11y-form-label` passed; states use ARIA attributes.       |
| 1.4.1 Use of Color, A                   | not tested | No automated check; error text and pressed state carry text and shape as well.     |
| 3.3.1 Error Identification, A           | pass       | The error input has `aria-invalid` and `aria-describedby` pointing at its message. |
| 3.3.2 Labels or Instructions, A         | pass       | `a11y-form-label` passed; every input has a matching `label`.                      |
| 4.1.3 Status Messages, AA               | pass       | Success and error cards use `role="status"` and `role="alert"`.                    |
| 2.3.3 Animation from Interactions, AAA  | pass       | `prefers-reduced-motion: reduce` removes the card animation and button transition. |
| 1.3.1 Info and Relationships, A         | pass       | One `h1`, section `h2` headings, and `article` cards keep the outline logical.     |

Guardrail run: `a11y-aria-hidden-focusable`, `a11y-button-name`,
`a11y-focus-visible`, `a11y-form-label`, `a11y-html-lang`, `a11y-iframe-title`,
`a11y-img-alt`, `a11y-no-autoplay`, `a11y-positive-tabindex`,
`a11y-role-button-focusable`, `a11y-test-required`, `a11y-video-captions`: all
passed on `index.html` and `fixture.css`.
