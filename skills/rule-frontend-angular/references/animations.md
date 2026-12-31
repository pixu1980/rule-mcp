# Enter and leave animations

Served reference for rule-frontend-angular.

`animate.enter` / `animate.leave` usually take a CSS class name, which
[rule-styleguide-css](../../rule-styleguide-css/SKILL.md) forbids. Animate an entrance from the sheet with `@starting-style` on the
`[data-part]` selector. For an exit use the event form, which takes a function:
Angular keeps the element in the DOM until `animationComplete()` runs.

```typescript
import { Component, signal } from "@angular/core";
import type { AnimationCallbackEvent } from "@angular/core";

/** Panel that fades out before Angular removes it from the DOM. */
@Component({
  selector: "fade-panel",
  template: `
    <button type="button" data-part="toggle" [attr.aria-expanded]="open()" (click)="open.set(!open())">Details</button>
    @if (open()) {
      <section data-part="panel" (animate.leave)="fadeOut($event)">Content</section>
    }
  `,
})
export class FadePanel {
  protected readonly open = signal(false);

  protected fadeOut(event: AnimationCallbackEvent): void {
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 200;

    event.target.animate({ opacity: [1, 0] }, { duration }).finished.finally(() => event.animationComplete());
  }
}
```
