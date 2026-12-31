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
