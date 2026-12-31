# Angular Performance & Best Practices

Served reference for rule-frontend-angular. The auxiliary review assets live under `references/knowledge/`, `references/checklists/`, `references/prompts/` and `references/templates/`.

This section extends rule-frontend-angular with a structured performance review methodology based on common Angular change detection, signal, and architecture patterns.

### When to activate

- Review Angular component performance
- Refactor component state and change detection strategy
- Explain unexpected re-renders or unnecessary change detection cycles
- Improve slow forms, lists, modals, dashboards, or large components
- Decide between Signals, async pipe, `OnPush`, or eager checking (`ChangeDetectionStrategy.Eager` on v22+, `ChangeDetectionStrategy.Default` up to v21)
- Write PR feedback about Angular code quality
- Split a large Angular component into smaller pieces

### Operating principles

1. **Change detection is the key lever.** With Zone.js and eager change detection (`Eager` on v22+, `Default` up to v21), every async event checks every component. `OnPush` checks only when inputs change, template events fire, async pipes emit, or a signal read in the template changes. Zoneless apps drop Zone.js and schedule checks only from those notifications.

2. **Signals (Angular 16+) are the future.** Prefer `signal()` / `computed()` / `effect()` over `BehaviorSubject` + `async` pipe for component state.

3. **Classify each issue** as: correctness bug, performance risk, maintainability risk, API design risk, visual glitch, premature optimization.

4. **Keep the smallest safe change first.**

### Review workflow

1. Identify the symptom (slow typing, too many change detection cycles, flickering overlays, large component, memory leaks)
2. Find the owner (change detection trigger, signal dependency, subscription lifecycle, component tree depth)
3. Match to one of the 10 patterns below
4. Explain the risk
5. Propose smallest fix
6. End with a rule of thumb

### The 10 patterns

#### 1. `OnPush` everywhere, zoneless where possible

`OnPush` reduces unnecessary checks. Components update only when inputs change,
template events fire, async pipes emit, or a template signal changes.

- **v22+**: `OnPush` is the default. Do not set `changeDetection` explicitly.
- **up to v21**: set it on every component.

```typescript
// up to v21
/** Component that opts in to OnPush explicitly (v21 and earlier). */
@Component({
  selector: "my-component",
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `...`,
})
export class MyComponent {}
```

**Zoneless.** Zoneless is the default from v21: check that no
`provideZoneChangeDetection()` overrides it. On v20 opt in with
`provideZonelessChangeDetection()` at bootstrap
(`provideExperimentalZonelessChangeDetection()` on v18-v19). Then remove `zone.js`
and `zone.js/testing` from the build and test polyfills. Zoneless requires
components that notify Angular through signals, inputs, template events, the
`async` pipe or `markForCheck()` - the same contract as `OnPush`. With the Angular
CLI MCP server available, its `onpush_zoneless_migration` tool plans the
migration file by file.

Rule: _`OnPush` on every component (implicit on v22+). Use `Eager` (`Default` up to v21) only with a stated reason. Stay zoneless._

#### 2. Prefer Signals over `BehaviorSubject` + `async` pipe

`signal()` is simpler, zone-independent, and enables zoneless change detection.

```typescript
// ❌ RxJS for component state
private dataSubject = new BehaviorSubject<Data | null>(null);
data$ = this.dataSubject.asObservable();

// ✅ Signal - simpler, zoneless-ready
private dataSignal = signal<Data | null>(null);
readonly data = this.dataSignal.asReadonly();
```

Rule: _Use `signal()` for local state, RxJS for complex async streams (debounce, combineLatest, etc.)._

#### 3. Track a stable identity in `@for`

`track` is mandatory in `@for`: a block without it does not compile. The risk is
the expression you pass. `track $index` matches items by position, so a list that
reorders, filters, inserts or deletes rebuilds the wrong DOM nodes - the same bug
as React's `key={index}`.

```html
<!-- ✅ Stable identity -->
@for (item of items; track item.id) {
<li data-part="item">{{ item.title }}</li>
}

<!-- ❌ Position-based identity on a mutable list -->
@for (item of items; track $index) {
<li data-part="item">{{ item.title }}</li>
}
```

Rule: _Always provide a stable identity `track` in `@for`. Never use index for mutable lists._

#### 4. Compute values synchronously, not in lifecycle hooks

Derive displayed values during render, not in `ngOnChanges` or `ngDoCheck`.

```typescript
// ❌ Computed in lifecycle
private _items = signal<Item[]>([]);
readonly sortedItems = signal<Item[]>([]);

constructor() {
  effect(() => {
    this.sortedItems.set([...this._items()].sort((a, b) => a.price - b.price));
  });
}

// ✅ Computed with computed()
readonly sortedItems = computed(() =>
  [...this._items()].sort((a, b) => a.price - b.price)
);
```

Rule: _Use `computed()` for derived values, not `effect()` or lifecycle hooks._

#### 5. Unsubscribe in `ngOnDestroy` or use `takeUntilDestroyed`

Every subscription, interval, and event listener MUST be cleaned up.

```typescript
// ❌ Memory leak - no unsubscribe
this.route.params.subscribe((params) => {
  this.loadData(params.id);
});

// ✅ takeUntilDestroyed (Angular 16+) - no argument inside an injection context
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

constructor() {
  this.route.params.pipe(takeUntilDestroyed()).subscribe((params) => {
    this.loadData(params.id);
  });
}

// ✅ Outside an injection context (ngOnInit, methods) pass a DestroyRef,
// or it throws NG0203
private destroyRef = inject(DestroyRef);

ngOnInit() {
  this.route.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
    this.loadData(params.id);
  });
}
```

Rule: _Every subscription must be cleaned up. Prefer `takeUntilDestroyed` over manual `ngOnDestroy` Subject._

#### 6. Keep state in the component, not in global singletons

Service state persists across routes. Component-scoped state via `signal()` should be the default.

```typescript
// ✅ Local state - scoped to component
/** Search box whose term lives and dies with the component. */
@Component({ ... })
export class SearchComponent {
  private searchTerm = signal("");
}
```

Share state via services only when multiple unrelated components need the same data.

Rule: _Local state in `signal()`, shared state in service with `signal()`, async streams in RxJS._

#### 7. Lazy-load feature routes

Every route should be lazy-loaded. Never import everything in the root module.

```typescript
// routes.ts - lazy by default
/** Application routes; every entry loads its code on first navigation. */
export const routes: Routes = [
  {
    path: "admin",
    // A named export needs .then(); a bare import() expects a default export
    loadComponent: () => import("./admin/_AdminPanel.component").then((m) => m.AdminPanel),
  },
];
```

On v22+, `injectAsync()` does the same for a heavy service that only one action needs.
The service must be provided automatically (`@Service()` or `providedIn: "root"`).

```typescript
private readonly exporter = injectAsync(() => import("../../services/_export.service").then((m) => m.ExportService));

async exportReport(): Promise<void> {
  const exporter = await this.exporter();

  exporter.run();
}
```

Rule: _Every route is lazy. `loadComponent` / `loadChildren` by default._

#### 8. One responsibility = one reason to change

Split when data fetching, state transitions, formatting, and UI layout change for different reasons.

```typescript
// ✅ Service handles data
/** Owns the current user and its loading and error state. */
@Injectable({ providedIn: "root" }) // `@Service()` on v22+
export class UserService {
  private readonly userState = signal<User | null>(null);
  private readonly loadingState = signal(false);
  private readonly errorState = signal<string | null>(null);

  readonly user = this.userState.asReadonly();
  readonly isLoading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();

  /**
   * Fetch one user and publish it through the signals above.
   *
   * @param id - the user id
   */
  loadUser(id: string) {
    // fetch, then set userState / loadingState / errorState
  }
}

// ✅ Component handles display only
/** Renders the user that UserService owns; holds no state of its own. */
@Component({ ... })
export class UserProfile {
  private readonly userService = inject(UserService);
  readonly user = this.userService.user;
  readonly isLoading = this.userService.isLoading;
  readonly error = this.userService.error;
}
```

Rule: _Split when different changes affect different parts._

#### 9. Use `@defer` for below-the-fold content (Angular 17+)

`@defer` lazy-loads component code and renders it when conditions are met.

```html
@defer (on viewport) {
<heavy-chart />
} @placeholder {
<p data-part="placeholder">Chart loading...</p>
} @loading {
<p data-part="loading">Loading chart...</p>
}
```

Rule: _Defer heavy, non-critical components until they are visible or idle._

#### 10. Avoid `ngDoCheck` - use Signals and `computed` instead

`ngDoCheck` runs on every change detection cycle. It is almost always a performance smell.

```typescript
// ❌ ngDoCheck for manual comparison
ngDoCheck() {
  if (this.previousValue !== this.someValue) {
    // do work
  }
}

// ✅ Use signal + computed instead
readonly derived = computed(() => expensiveWork(this.someSignal()));
```

Rule: _If you reach for `ngDoCheck`, you are fighting the framework. Use signals instead._

### Decision matrix

| Symptom                           | Check first               | Likely pattern                        | Fix                                |
| --------------------------------- | ------------------------- | ------------------------------------- | ---------------------------------- |
| Slow typing / UI freezes          | Change detection strategy | `Eager`/`Default` instead of `OnPush` | `OnPush` (implicit v22+), zoneless |
| Too many change detection cycles  | State origin              | Service state used as local           | Move to component signal           |
| List recreates all DOM on update  | Track identity            | `track $index` on mutable list        | Add `track item.id`                |
| Stale displayed value             | Derivation                | Derived in lifecycle hook             | Use `computed()`                   |
| Memory leak on page switch        | Subscriptions             | Missing unsubscribe                   | Add `takeUntilDestroyed`           |
| Slow initial bundle               | Module structure          | Eager imports                         | Lazy-load routes                   |
| Component too large               | Reasons to change         | Mixed responsibilities                | Extract service + view             |
| Heavy chart blocks initial render | Defer strategy            | Eager heavy component                 | Use `@defer (on viewport)`         |
| Manual diff logic exists          | Lifecycle misuse          | `ngDoCheck`                           | Replace with `computed()`          |

### Supporting resources

| Resource               | Path                                             |
| ---------------------- | ------------------------------------------------ |
| PR review checklist    | `checklists/angular-performance-pr-checklist.md` |
| Decision matrix        | `checklists/decision-matrix.md`                  |
| System prompt          | `prompts/portable-system-prompt.md`              |
| Code review prompt     | `prompts/code-review-prompt.md`                  |
| Refactor prompt        | `prompts/refactor-prompt.md`                     |
| Teaching prompt        | `prompts/teaching-prompt.md`                     |
| Audit report template  | `templates/audit-report-template.md`             |
| PR comment template    | `templates/pr-comment-template.md`               |
| Refactor plan template | `templates/refactor-plan-template.md`            |
| Performance playbook   | `knowledge/angular-performance-playbook.md`      |

---
