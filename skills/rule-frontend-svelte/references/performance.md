# Svelte 5 Performance & Best Practices

Served reference for rule-frontend-svelte. Supporting playbook and assets live under `references/knowledge/`, `references/checklists/`, `references/prompts/` and `references/templates/`.

This section extends rule-frontend-svelte with a structured performance review methodology for Svelte 5 runes API.

### When to activate

- Review Svelte component performance
- Refactor reactive state with runes (`$state`, `$derived`, `$effect`)
- Debug unexpected reactivity or stale values
- Improve slow forms, lists, or large components
- Decide between `$derived`, `$effect`, or `$state` for computed values
- Write PR feedback about Svelte code quality
- Split a large Svelte component into smaller pieces

### Operating principles

1. **Runes are explicit reactivity.** Unlike Svelte 4's implicit `let` reactivity, Svelte 5 runes (`$state`, `$derived`, `$effect`) make reactive boundaries clear.

2. **`$derived` over `$effect` for computation.** `$effect` is for side effects, not derived state.

3. **Classify each issue** as: correctness bug, performance risk, maintainability risk, API design risk, premature optimization.

4. **Keep the smallest safe change first.**

### Review workflow

1. Identify the symptom (stale values, too many re-renders, watcher-like loops, slow lists, large component)
2. Find the owner (`$state` scope, reactive dependency, `$effect` trigger, store ownership)
3. Match to one of the 10 patterns below
4. Explain the risk
5. Propose smallest fix
6. End with a rule of thumb

### The 10 patterns

#### 1. `$derived` for derived values, not `$effect`

`$derived` runs during the reactive update and is cached. `$effect` runs after DOM update and is for side effects.

```svelte
<!-- ❌ Effect for derivation -->
<script>
  let count = $state(0);
  let doubled = $state(0);
  $effect(() => { doubled = count * 2; });
</script>

<!-- ✅ $derived for computation -->
<script>
  let count = $state(0);
  let doubled = $derived(count * 2);
</script>
```

Rule: _`$derived` for computed values. `$effect` for side effects (logging, localStorage, imperative APIs)._

#### 2. Keep `$state` as close as possible to usage

A `$state` update re-renders the component that owns it and any children that read it.

```svelte
<!-- ❌ State in App-unrelated children re-render on search -->
<script>
  let search = $state("");
</script>

<!-- ✅ Extract into SearchSection -->
<!-- SearchSection.svelte -->
<script>
  let search = $state("");
</script>
```

Rule: _Keep `$state` in the smallest component that needs it._

#### 3. Always use keys with `{#each}`

```svelte
<!-- ❌ Index as key - state, focus, animations break on reorder -->
{#each items as item, i (i)}
  <li data-part="item">{item.title}</li>
{/each}

<!-- ✅ Stable ID key -->
{#each items as item (item.id)}
  <li data-part="item">{item.title}</li>
{/each}
```

Rule: _Always provide a stable key expression in `{#each}`. Never use index for mutable lists._

#### 4. Use `{#key}` for intentional component reset

Svelte 5's `{#key expression}` block destroys and recreates its content when the expression changes.

```svelte
{#key selectedUserId}
  <UserForm {selectedUserId} />
{/key}
```

Rule: _Use `{#key}` to fully reset a component instead of manually reseting every internal value._

#### 5. Use snippets (`{#snippet}`) for reusable template logic

Svelte 5 snippets replace slot-based patterns and are more efficient.

```svelte
{#snippet itemTemplate(item)}
  <li data-part="item">
    <span data-part="title">{item.title}</span>
  </li>
{/snippet}

{#each items as item (item.id)}
  {@render itemTemplate(item)}
{/each}
```

Rule: _Use `{#snippet}` for reusable template fragments. They are compiled, not runtime._

#### 6. One responsibility = one reason to change

Split when data fetching, formatting, state transitions, and UI rendering change for different reasons.

```svelte
<!-- ✅ Use a store/module pattern -->
<script>
  import { getUsers } from "./_users.svelte.js";
  let users = $state([]);
  let loading = $state(true);

  $effect(() => { getUsers().then(u => { users = u; loading = false; }); });
</script>

<!-- View only -->
{#if loading}
  <p>Loading...</p>
{:else}
  <h1>{users[0]?.name}</h1>
{/if}
```

Rule: _Split when different changes affect different parts._

#### 7. `$effect` must clean up resources

Every `$effect` that sets up timers, event listeners, subscriptions, or observers must return a cleanup function.

```svelte
<script>
  let count = $state(0);

  $effect(() => {
    const timer = setInterval(() => count++, 1000);
    return () => clearInterval(timer); // ✅ cleanup
  });
</script>
```

Rule: _Every `$effect` with persistent side effects must return a cleanup function._

#### 8. Prefer `$derived` over `$state` + `$effect` for async resources with `$effect`

Use `$state` + `$effect` for manual async, or a store pattern with proper lifecycle.

```svelte
<script>
  let userId = $state(props.userId);
  let user = $state(null);
  let error = $state(null);

  $effect(() => {
    const id = userId;
    let cancelled = false;
    fetch(`/api/users/${id}`)
      .then(r => r.json())
      .then(data => { if (!cancelled) user = data; })
      .catch(e => { if (!cancelled) error = e.message; });
    return () => { cancelled = true; };
  });
</script>
```

Rule: _Handle race conditions in async `$effect` via cancellation flags or AbortController._

#### 9. Avoid `$state` for what can be derived

Don't store values that can be calculated from other reactive state.

```svelte
<!-- ❌ Storing derived values -->
<script>
  let firstName = $state("");
  let lastName = $state("");
  let fullName = $state("");
  $effect(() => { fullName = firstName + " " + lastName; });
</script>

<!-- ✅ Derive with $derived -->
<script>
  let firstName = $state("");
  let lastName = $state("");
  let fullName = $derived(firstName + " " + lastName);
</script>
```

Rule: _If a value can be computed from existing `$state`, use `$derived`. Don't store what you can compute._

#### 10. Use Svelte stores (`.svelte.js` files) for shared state

Shared reactive state belongs in `.svelte.js` module files or stores, not in component-scoped `$state`.

```js
// stores/_todos.svelte.js
let todos = $state([]);

export function getTodos() {
  return todos;
}
export function addTodo(title) {
  todos = [...todos, { id: crypto.randomUUID(), title, completed: false }];
}
```

Rule: _Component `$state` for local state. `.svelte.js` module `$state` for shared state._

### Decision matrix

| Symptom                           | Check first        | Likely pattern                   | Fix                          |
| --------------------------------- | ------------------ | -------------------------------- | ---------------------------- |
| Derived value stale               | Derivation method  | `$effect` used for computation   | Use `$derived`               |
| Effect runs more than expected    | Dependencies       | Unstable reactive dep in $effect | Stabilize dep or check scope |
| List loses focus on reorder       | Key                | No `{#each}` key or index key    | Add stable key expression    |
| Component keeps stale form data   | Identity           | Missing reset                    | Use `{#key entityId}`        |
| Sibling re-renders on input       | State owner        | `$state` too high                | Move state down              |
| Memory leak on route change       | Effect cleanup     | Missing cleanup return           | Add cleanup to `$effect`     |
| Race condition in fetch           | Async effect       | No cancellation flag             | Add `AbortController`        |
| Storing what can be computed      | State choice       | `$state` + `$effect` for derived | Use `$derived`               |
| Large component is hard to change | Responsibilities   | Mixed concerns                   | Extract store + view         |
| Shared state scattered            | Store architecture | Component-scoped shared state    | Use `.svelte.js` module      |

### Supporting resources

| Resource               | Path                                            |
| ---------------------- | ----------------------------------------------- |
| 10 detailed examples   | `examples/performance/01-*.md` ... `10-*.md`    |
| PR review checklist    | `checklists/svelte-performance-pr-checklist.md` |
| Decision matrix        | `checklists/decision-matrix.md`                 |
| System prompt          | `prompts/portable-system-prompt.md`             |
| Code review prompt     | `prompts/code-review-prompt.md`                 |
| Refactor prompt        | `prompts/refactor-prompt.md`                    |
| Teaching prompt        | `prompts/teaching-prompt.md`                    |
| Audit report template  | `templates/audit-report-template.md`            |
| PR comment template    | `templates/pr-comment-template.md`              |
| Refactor plan template | `templates/refactor-plan-template.md`           |
| Performance playbook   | `knowledge/svelte-performance-playbook.md`      |

---
