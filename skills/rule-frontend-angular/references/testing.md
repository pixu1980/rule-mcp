# Testing

Served reference for rule-frontend-angular.

- Set inputs with `fixture.componentRef.setInput()`, then `await fixture.whenStable()`.
  Avoid `fixture.detectChanges()`: it hides a missing signal notification that a
  zoneless app would show as a stale view.
- `fakeAsync()` and `tick()` need `zone.js`: use the fake timers of the test runner.
- Query by `[data-part]` and `[data-*]`, the same contract the stylesheet uses.
- On v20 add `provideZonelessChangeDetection()` to the testing providers when the app is zoneless.
- HTTP: `provideHttpClientTesting()` and `HttpTestingController`.

```typescript
// components/TodoItem/__tests__/_TodoItem.component.spec.ts
import { TestBed } from "@angular/core/testing";

import { TodoItem } from "../index";

describe("TodoItem", () => {
  it("marks a completed todo and reports its deletion", async () => {
    const fixture = TestBed.createComponent(TodoItem);
    const host: HTMLElement = fixture.nativeElement;
    const deleted: string[] = [];

    fixture.componentInstance.delete.subscribe((id) => deleted.push(id));
    fixture.componentRef.setInput("todo", { id: "1", title: "Buy milk", completed: false });
    await fixture.whenStable();
    expect(host.querySelector('[data-state-completed="done"]')).toBeNull();

    fixture.componentRef.setInput("todo", { id: "1", title: "Buy milk", completed: true });
    await fixture.whenStable();
    expect(host.querySelector('[data-state-completed="done"]')).not.toBeNull();

    host.querySelector<HTMLButtonElement>('[data-part="delete"]')!.click();
    expect(deleted).toEqual(["1"]);
  });
});
```
