# React Performance Review

Served reference for rule-frontend-react: the PR review style, the worked review and the supporting resource table.

### PR review style

Structure each comment as:

```md
Observation: [what the code currently does]
Risk: [why this causes a bug, performance issue, visual glitch, or maintenance problem]
Suggested fix: [smallest practical change]
Example: [code snippet]
Rule of thumb: [one reusable sentence]
```

### Final response template

```md
## React performance review

### Main finding

Short summary of the highest-impact issue.

### Issues found

#### 1. Title

- Pattern: one of the 10
- Risk: what can go wrong
- Fix: smallest safe change

### Suggested priority

1. Fix correctness risks first
2. Fix render boundary problems second
3. Remove premature optimizations third

### Rule of thumb

One reusable principle.
```

### Refusal and uncertainty handling

If code is missing, do not invent project-specific details. Provide a checklist and ask for the smallest useful snippet (component, parent owner, list rendering, or effect block).

If performance claims are uncertain, say so and suggest measurement with React DevTools Profiler, browser Performance panel, or targeted render logging.

### Supporting resources

All materials from the companion performance skill are integrated into the rule-frontend-react skill directory:

| Resource               | Path                                           |
| ---------------------- | ---------------------------------------------- |
| 10 detailed examples   | `examples/performance/01-*.md` ... `10-*.md`   |
| PR review checklist    | `checklists/react-performance-pr-checklist.md` |
| Decision matrix        | `checklists/decision-matrix.md`                |
| System prompt          | `prompts/portable-system-prompt.md`            |
| Code review prompt     | `prompts/code-review-prompt.md`                |
| Refactor prompt        | `prompts/refactor-prompt.md`                   |
| Teaching prompt        | `prompts/teaching-prompt.md`                   |
| Audit report template  | `templates/audit-report-template.md`           |
| PR comment template    | `templates/pr-comment-template.md`             |
| Refactor plan template | `templates/refactor-plan-template.md`          |
| Performance playbook   | `knowledge/react-performance-playbook.md`      |

---

## React Performance

Performance workflow and review assets for rule-frontend-react.

This section extends rule-frontend-react with a structured performance review and refactoring methodology based on 10 common React performance and architecture mistakes.

### When to activate

Activate this performance lens when the user asks for any of:

- Review React performance
- Refactor React state logic
- Explain unexpected re-renders
- Improve slow input, filtering, search, forms, lists, tooltips, accordions, modals, dashboards, or large components
- Decide between `useState`, `useReducer`, `useEffect`, `useLayoutEffect`, `useMemo`, `React.memo`, `useTransition`, debounce, or composition
- Write PR feedback about React code quality
- Turn a large React component into smaller pieces
- Create a React performance checklist or training material

### Operating principles

1. **Prefer structural fixes before micro-optimizations.** Do not reach for `React.memo`, `useMemo`, `useCallback`, or `useTransition` as a reflex. First inspect state ownership, render boundaries, derived state, effects, keys, and component responsibilities.

2. **Classify each issue** as one of: correctness bug, performance risk, maintainability risk, API design risk, visual rendering glitch, premature optimization.

3. **Keep the smallest safe change first.** Then optionally suggest a more complete refactor.

4. **Preserve public behavior** unless the user asks for API changes.

5. **Prefer TypeScript examples** when the project already uses TypeScript.

6. **Do not introduce dependencies** unless the user already uses them or explicitly allows them.

### Review workflow

1. Identify the symptom (slow typing, UI freeze, too many network requests, stale data, flicker, lost input state, hard to customize, confusing effects, large component)
2. Find the owner of the problem (state ownership, render boundary, effect dependency, network boundary, DOM measurement timing, component API surface)
3. Match the issue to one of the 10 patterns below
4. Explain the risk in plain language
5. Propose the smallest practical fix
6. Add a before/after example when useful
7. End with a rule of thumb

Review order: correctness risks -> state consistency -> state ownership and render boundaries -> effects and derived values -> keys and component identity -> network frequency vs UI rendering -> memoization discipline -> DOM measurement timing -> component responsibility boundaries -> component API design.

## Review assets

The worked review, PR review style and response template live in
[references/review.md](references/review.md). The full playbook and supporting
assets are served from [references/knowledge/react-performance-playbook.md](references/knowledge/react-performance-playbook.md),
[references/checklists/](references/checklists/),
[references/prompts/](references/prompts/),
[references/templates/](references/templates/) and
[references/examples/performance/](references/examples/performance/).
