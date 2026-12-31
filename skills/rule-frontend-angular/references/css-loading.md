# CSS Loading - Angular Style

Served reference for rule-frontend-angular.

Use Angular's native `styleUrl` (v17+; `styleUrls: [...]` before) in the
`@Component` decorator, with a path relative to the component file.
No fetch/adoptedStyleSheets needed - Angular handles scoped CSS loading.

```typescript
/** Minimal component whose styles load from an external sheet. */
@Component({
  selector: "my-component",
  styleUrl: "./_MyComponent.component.css",
  template: `...`,
})
export class MyComponent {}
```
