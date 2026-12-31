---
name: rule-ui-design-system
description: >-
  Use when creating production-grade UI components and design systems. Covers component composition, interaction design, accessibility states, external CSS, and design critique of a generated interface one axis at a time.
tags:
  - ui
  - design-system
  - frontend
  - visual-design
  - aesthetics
  - accessibility
frameworks: [all]
guardrails: [ui-token-no-hardcoded, ui-token-two-level, ui-states-required, ui-reduced-motion, ui-no-remote-font, ui-reuse-system-component]
---

# rule-ui-design-system - Distinctive UI design within rule-mcp rules

This skill adapts the creative intent of `frontend-design` to the rule-mcp MCP
skill ecosystem. It is the design-direction layer: it helps agents create
interfaces with a strong visual point of view while remaining compliant with
all rule-mcp implementation styleguides.

Use it when the task asks to design, beautify, restyle, polish, brand, or build
any visible UI surface.

## Non-negotiable rule-mcp constraints

Design ambition never overrides implementation rules:

1. **Zero CSS classes** - use semantic elements plus `[data-part]`, `[data-*]`,
   ARIA states, and element selectors.
2. **Zero inline styles** - no `style="..."`, no JSX `style={{...}}`.
3. **Flex first** - `display: grid` only for named areas, subgrid, explicit placement, or auto-fit tracks; anything a flex row or column can do is flex.
4. **Semantic HTML first** - choose `main`, `section`, `article`, `header`,
   `nav`, `aside`, `form`, `fieldset`, `ul`, `ol`, `li`, `button`, `dialog`,
   and headings before generic containers.
5. **External styling only** - framework-native CSS files or
   `CSSStyleSheet`/`adoptedStyleSheets` for web components.
6. **Accessible by default** - WCAG 2.2 AA, visible focus, keyboard paths,
   labels, reduced-motion fallback, and meaningful text alternatives.
7. **Barrel file tree** - follow `rule-styleguide-naming` conventions.
8. **No design shortcuts** - no Tailwind, CSS-in-JS, generic utility classes,
   or remote font dependency unless the project explicitly accepts it.

## Design thinking sequence

Before writing UI code, answer these in the implementation notes or PR body:

| Question       | Output                                                                                                                                          |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Purpose        | What problem does this UI solve and for whom?                                                                                                   |
| Tone           | Pick a precise direction: brutalist/raw, editorial, luxury/refined, playful, retro-futuristic, industrial, organic, art-deco, soft/pastel, etc. |
| Differentiator | What is the one unforgettable detail?                                                                                                           |
| Constraints    | Framework, performance, a11y, motion, theme, and deployment constraints.                                                                        |
| Translation    | Which rule-mcp skill and component pattern owns the implementation?                                                                             |

## Aesthetic direction rules

Commit to one memorable direction. Do not blend unrelated trends.

### Typography

- Avoid generic defaults like Arial, Roboto, Inter, or anonymous system stacks
  as the primary expression.
- Prefer self-hosted or project-approved typefaces.
- Pair a characterful display face with a restrained body face.
- If custom fonts are unavailable, choose a deliberate fallback strategy and
  document it.
- Use typographic rhythm: scale, line height, tracking, measure, and hierarchy.

### Color and theme

- Define tokens with CSS custom properties in the external CSS surface.
- Use one dominant palette and one sharp accent instead of evenly distributed
  timid colors.
- Ensure contrast targets meet WCAG 2.2 AA.
- Provide dark/light or high-contrast behavior only when the product requires
  it; avoid theming for its own sake.

### Motion

- Prefer CSS animations and transitions.
- Add high-impact moments: staged entry, state transitions, loading feedback,
  or one memorable hover/focus behavior.
- Respect `prefers-reduced-motion`.
- Do not add motion that hides content, delays interaction, or harms keyboard
  users.

### Spatial composition

- Use deliberate composition: asymmetry, editorial grids, dense control panels,
  refined negative space, diagonal rhythm, overlap, or strict geometric order.
- Keep reading order logical even when the visual layout is expressive.
- Use `data-part` names to encode structure, not appearance.

### Background and texture

- Build atmosphere with CSS gradients, masks, SVG backgrounds, borders, shadow,
  noise assets, or layered transparency - never inline styles.
- Keep decorative effects non-essential and accessible.
- Avoid generic purple gradients on white, stock SaaS cards, and predictable AI
  landing-page layouts.

## Design tokens

Two categories: **foundations** and **components**. Foundations hold the primitive palette and the semantic roles; components hold component-scoped tokens. Only the semantic layer changes for a theme, so primitives and components stay put.

- Primitive tokens live under `foundation.color.primitive.*`; component CSS never references them directly.
- Semantic roles describe purpose, not appearance: `--color-surface`, `--color-text`, `--color-primary`. Do not name a role after a palette shade at the point of use (`--color-gray-100`).
- Component tokens reference semantic roles: `--button-bg: var(--color-primary)`, `--button-padding-inline: var(--space-md)`. A component token that points straight at a primitive skips the semantic layer.
- Dark mode and high-contrast themes remap the semantic layer only.
- WCAG 2.2 AA contrast is the floor; `rule-styleguide-a11y` owns the check. `rule-styleguide-css` owns CSS syntax and selectors; this skill decides the tokens.

### Source format and build step

`tokens.json` is DTCG-conformant (`$value`, `$type`, `$description`, groups and `{group.token}` aliases) and is the source of truth when more than one platform consumes the tokens: web, mobile, email or native. The two CSS custom property partials are generated from it.

**Decision rule:** add the token build step only when a second platform consumes the tokens. Until then the CSS partials are the source and no token tooling is added. Templates: `assets/templates/tokens.json`, `assets/templates/tokens.foundations.css`, `assets/templates/tokens.components.css`.

## Component contract and API rules

- **Compound components over configuration.** A component with many boolean
  variants is a design smell; compose parts instead. `article[data-part="card"]`
  with `header`, `body` and `footer` parts beats `showHeader`, `showFooter` and
  `compact` flags.
- **Rule of Three.** The third real occurrence earns the abstraction. Two
  duplicates are cheaper than the wrong shared component.
- **No prop explosion.** Beyond a small, documented surface, split or compose.
  A component that accepts every visual decision as a prop is a design system
  in disguise.
- **Reuse before creating.** Search the system before accepting a new local
  component. A system component reimplemented locally is a divergence, not a
  feature.
- **Semantics stay rule-mcp.** `[data-part]`, element selectors and semantic
  HTML; no CSS classes, no inline styles, external CSS only. Component APIs
  expose parts and states, never class names or style objects.

## States matrix

Every interactive control covers the states that apply to it; the a11y skill
owns focus visibility (`a11y-focus-visible`) and this matrix owns the rest.
Attribute and ARIA conventions, not classes, carry the state.

| State          | Attribute / ARIA                                          | Requirement                                                              |
| -------------- | --------------------------------------------------------- | ------------------------------------------------------------------------ |
| Default        | none                                                      | Rest state; contrast meets WCAG 2.2 AA                                   |
| Hover          | `:hover`                                                  | Pointer affordance only; never the sole signal of availability           |
| Focus-visible  | `:focus-visible`                                          | Visible ring with sufficient contrast; owned by `a11y-focus-visible`     |
| Active         | `:active`, `aria-pressed`, `[data-state="active"]`        | Pressed/selected feedback, not carried by color alone                    |
| Disabled       | `disabled`, `aria-disabled="true"`                        | Explains why when the reason is not obvious; no opacity-only cue         |
| Loading        | `aria-busy="true"`, `[data-state="loading"]`              | Keeps layout stable, announces progress where needed, disables re-submit |
| Empty          | `[data-state="empty"]`                                    | States what is missing and offers the next action                        |
| Error          | `aria-invalid="true"`, `aria-describedby`, `role="alert"` | Labels the field, explains the fix, not color alone                      |
| Success        | `role="status"`, `[data-state="success"]`                 | Confirms the outcome and what happens next, not color alone              |
| Reduced motion | `@media (prefers-reduced-motion: reduce)`                 | Removes or replaces motion; content and interaction stay intact          |

Template: `assets/templates/states-matrix.md` expands each row with the CSS
attribute selector and the accessibility note.

## Framework CSS mechanisms

The framework skill remains implementation truth; this matrix shows where the
external CSS lives so the design system never introduces classes or inline
styles.

| Framework                | CSS mechanism                                                             | Notes                                                             |
| ------------------------ | ------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Vanilla / Web Components | External `.css` file, `CSSStyleSheet.replaceSync`, `adoptedStyleSheets`   | One shared sheet per stylesheet; `[data-part]` inside the element |
| React / Solid            | External `.css` at module scope (`import` or adoptedStyleSheets)          | No CSS-in-JS, no Tailwind, no class names                         |
| Vue                      | External `.css` loaded at module scope                                    | No scoped `<style>` blocks                                        |
| Angular                  | `styleUrl: "./_Name.component.css"` on the standalone component           | No inline `styles` array with design values                       |
| Svelte                   | Scoped `<style>` block in the `.svelte` file, external import for globals | Svelte's native scoping; still element and `data-part` selectors  |

Embedding a web component in a framework: check Custom Elements Everywhere for
property/event mapping before adding adapters.

## Implementation pattern

### Web component / vanilla

```js
import cssText from "./_Showcase.css?raw";

const sheet = new CSSStyleSheet();
sheet.replaceSync(cssText);

export class ShowcasePanel extends HTMLElement {
  connectedCallback() {
    this.attachStyles();
    this.render();
  }

  attachStyles() {
    if (!document.adoptedStyleSheets.includes(sheet)) {
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    }
  }

  render() {
    this.innerHTML = `
      <article data-part="panel" aria-labelledby="showcase-title">
        <header data-part="masthead">
          <p data-part="eyebrow">Design system</p>
          <h2 id="showcase-title">Editorial command surface</h2>
        </header>
        <section data-part="content">
          <p>Distinctive visuals, semantic structure, and accessible states.</p>
        </section>
      </article>
    `;
  }
}
```

```css
article[data-part="panel"] {
  --surface: oklch(18% 0.03 260);
  --ink: oklch(94% 0.02 92);
  --accent: oklch(74% 0.18 54);

  color: var(--ink);
  background:
    radial-gradient(circle at 12% 12%, color-mix(in oklch, var(--accent), transparent 64%), transparent 32rem), linear-gradient(135deg, var(--surface), oklch(10% 0.04 260));
  border: 0.1rem solid color-mix(in oklch, var(--ink), transparent 80%);
}

[data-part="eyebrow"] {
  color: var(--accent);
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

@media (prefers-reduced-motion: no-preference) {
  article[data-part="panel"] {
    animation: panel-enter 520ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
  }
}
```

### Framework components

For React, Vue, Angular, Svelte, SolidJS, Astro, Next, Nuxt, or Remix:

1. Read this skill for the visual direction.
2. Read the framework skill for implementation constraints.
3. Read `rule-styleguide` and focused styleguide sub-skills for semantics,
   CSS, a11y, naming, and validation.
4. Generate code using the framework's accepted external CSS mechanism.

## Design critique of a generated interface, one axis per pass

"Review this design and tell me what is wrong" returns a list nobody can act on:
a dozen observations across five axes, none of them ranked, most of them true and
useless. A critique is worth having when it is **one pass per axis, in order,
with the other axes explicitly out of scope.**

Four passes, and the order is the argument:

| Pass                  | Ask for                                                                                                                                                                                     | Why here                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 1. Accessibility      | A criteria report against `rule-styleguide-a11y` and WCAG 2.2 criteria by number (contrast, target size, focus, keyboard, names, errors, status, motion), including criteria nothing tested | It is the foundation. Fixing it later means redoing the passes that assumed it                      |
| 2. Visual hierarchy   | Whether prominence matches importance, ignoring whether it is attractive                                                                                                                    | Says what a user sees first, second, third, which is a functional question wearing a visual costume |
| 3. Content            | Labels that are ambiguous, jargon, longer than they need to be, or that fail to state the consequence of the action                                                                         | Polish, if the context was right. Repair, if it was not                                             |
| 4. Interaction states | Missing hover, focus, loading, empty, error, success, disabled                                                                                                                              | Everything above assumed the happy path. This is where generated work is thinnest                   |

**State the exclusion out loud in each pass**, so the answer stays on one axis.
"Ignore hierarchy and copy; judge only accessibility conformance", "Ignore
accessibility and copy; judge whether prominence matches importance", "Ignore
styling; judge labels and consequences", and "Ignore hierarchy; judge missing
states" each get a usable answer. Asking about hierarchy without the exclusion
gets opinions about the color palette.

### Pass 1 criteria report

Pass 1 returns a table, not a paragraph. Reference `rule-styleguide-a11y` for the
mechanical checks and list WCAG 2.2 criteria by number, including the ones
nothing tested.

| Criterion                               | Outcome    | Evidence                                        |
| --------------------------------------- | ---------- | ----------------------------------------------- |
| 1.4.3 Contrast (Minimum), AA            | pass/fail  | measured ratio or the selector checked          |
| 2.4.7 Focus Visible, AA                 | pass/fail  | focus ring rule and `a11y-focus-visible` result |
| 2.5.8 Target Size (Minimum), AA         | pass/fail  | control dimensions                              |
| 2.1.1 Keyboard, A                       | pass/fail  | keyboard path through the control               |
| 4.1.2 Name, Role, Value, A              | pass/fail  | accessible name and state attributes            |
| 1.4.1 Use of Color, A                   | pass/fail  | second signal beside color                      |
| 3.3.1 Error Identification, A           | fail/pass  | error text tied to the field                    |
| 4.1.3 Status Messages, AA               | pass/fail  | live region or status role                      |
| 2.3.3 Animation from Interactions, AAA  | pass/fail  | reduced-motion rule                             |
| 1.3.1 Info and Relationships, A         | pass/fail  | heading order and landmark structure            |
| 2.4.11 Focus Not Obscured (Minimum), AA | not tested | say so when no overlay was exercised            |

**Fix one finding at a time, in the order of the passes, not the list.** Each
change is then reviewable against the thing it was supposed to address, and a
later pass cannot quietly undo an earlier one. A batch fix that repairs the
hierarchy and breaks the contrast is indistinguishable from success at the end.

### Where a generated interface is predictably thin

- **Every state that is not the happy path.** Empty, loading, error, partial,
  offline, too-long, too-many. A generated screen is almost always the screen
  with plausible data in it.
- **Hierarchy that follows visual weight rather than importance.** Everything is
  emphasized, so nothing is, and the primary action sits at the same level as a
  secondary one.
- **Copy that names the mechanism instead of the consequence.** "Submit" and
  "Confirm" where the honest label is what the user will have done.
- **Color doing a job alone.** Status, validity and selection each need a second
  signal that survives grayscale.
- **A design-system component reimplemented locally** because generating one is
  easier than finding the one that exists. Search the system before accepting a
  new component.

### Give the context that removes the critique

Two inputs change what comes back on the first attempt: the design system to work
inside, and a short specification of the information architecture and what the
screen is for. Supplied up front, pass 3 becomes polish. Withheld, it becomes
repair, and passes 1 and 2 are repairing decisions that should never have been
made.

Accessibility findings stay a criteria report: one WCAG 2.2 criterion per row
with an outcome (pass, fail or not tested) and the evidence, including the
criteria nothing tested. A paragraph of impressions is not a report.

## Documentation artifact

Pick the artifact by project shape; the decision is a rule, not a mandate.

| Project shape                         | Artifact                                     |
| ------------------------------------- | -------------------------------------------- |
| Solo or small, no build pipeline      | One static `design-system.html`              |
| Project already uses Storybook        | Stories, one per component state             |
| Larger system with multiple consumers | A custom internal site generated from tokens |

The artifact renders every token and every component state; that is the part
that actually gets used. The default static template is
`assets/templates/design-system.html` with `design-system.css`, linked to the
two token partials.

## Guardrails and escape hatch

The six guardrails trigger on files under `src/`; `ui-token-two-level` also checks
`tokens.json`. The a11y skill keeps focus visibility (`a11y-focus-visible`) and
`rule-styleguide-css` keeps CSS syntax.

| Rule id                     | Rejects                                                         | Tier |
| --------------------------- | --------------------------------------------------------------- | ---- |
| `ui-token-no-hardcoded`     | raw hex or spacing where a token exists                         | A    |
| `ui-token-two-level`        | a component token that skips the semantic layer                 | A    |
| `ui-states-required`        | an interactive control with no disabled, loading or error state | A    |
| `ui-reduced-motion`         | animation or transition with no `prefers-reduced-motion`        | A    |
| `ui-no-remote-font`         | an unapproved remote font dependency                            | B    |
| `ui-reuse-system-component` | a system component reimplemented locally                        | B    |

**Escape hatch:** add a reasoned comment in the file, `/* rule-mcp-allow: <rule-id> -- <reason> */` (or `// ...` in JS/TS). The reason is required and the exception is reviewed in the commit diff. `ui-token-no-hardcoded` skips files with no token usage, and `ui-reuse-system-component` skips when no system component listing is available.

## Versioning and deprecation

Semantic Versioning 2.0.0 applies to the token package and the component API:

- **Major**: token rename or removal, component removal, or any change that
  breaks an existing consumer contract. Deprecations are announced one major
  version ahead.
- **Minor**: a new semantic token, a new component, or a backward-compatible
  addition.
- **Patch**: a token value change that keeps the contract and names, or a
  bug fix.
- Mark a deprecated token with DTCG `$deprecated` (`true` or a reason string)
  and keep the old name as an alias for one major release. Keep a deprecated
  component exported with a deprecation notice for one major release.
- The changelog is generated from the commit rule (`type(scope): subject`), as
  in the toolchain area.

## Design review checklist

- [ ] A clear aesthetic direction is stated before implementation.
- [ ] The memorable differentiator is visible in typography, motion, layout, or
      atmosphere.
- [ ] No CSS classes or inline styles are used.
- [ ] All selectors are semantic elements, `[data-part]`, `[data-*]`, or states.
- [ ] Every interactive element has accessible name, focus, keyboard behavior,
      and state feedback.
- [ ] Motion respects `prefers-reduced-motion`.
- [ ] Color contrast is WCAG 2.2 AA.
- [ ] File tree follows barrel and naming conventions.
- [ ] The framework-specific skill remains the source of implementation truth.
- [ ] `rule_tool_check` passes before handoff.

## Pair with these skills

| Need              | Skill                                                        |
| ----------------- | ------------------------------------------------------------ |
| Routing           | [rule-mcp](../rule/SKILL.md)                                 |
| Frontend umbrella | [rule-frontend](../rule-frontend/SKILL.md)                   |
| CSS rules         | [rule-styleguide-css](../rule-styleguide-css/SKILL.md)       |
| Semantic HTML     | [rule-styleguide-html](../rule-styleguide-html/SKILL.md)     |
| Accessibility     | [rule-styleguide-a11y](../rule-styleguide-a11y/SKILL.md)     |
| Naming/file tree  | [rule-styleguide-naming](../rule-styleguide-naming/SKILL.md) |
| Validation        | [rule_tool_check](../rule/SKILL.md) via MCP tool             |

## See also

- [rule-mcp](../rule/SKILL.md) - Central skill and tool dispatcher
- [rule-styleguide](../rule-styleguide/SKILL.md) - Shared coding standards
- [rule-frontend](../rule-frontend/SKILL.md) - Frontend framework index
