# Loading data

Served reference for rule-frontend-angular.

`httpResource()` refetches when a signal it reads changes and cancels the stale
request. Use it for reads only; send writes through `HttpClient`. Up to v20 also
register `provideHttpClient()`.

```typescript
import { Component, input } from "@angular/core";
import { httpResource } from "@angular/common/http";

interface User {
  id: string;
  name: string;
}

/** Profile that reloads whenever its `userId` input changes. */
@Component({
  selector: "user-profile",
  template: `
    @if (user.isLoading()) {
      <p data-part="loading" role="status">Loading...</p>
    } @else if (user.error()) {
      <p data-part="error" role="alert">Could not load the user.</p>
      <button type="button" data-part="retry" (click)="user.reload()">Retry</button>
    } @else if (user.hasValue()) {
      <h2 data-part="name">{{ user.value().name }}</h2>
    }
  `,
})
export class UserProfile {
  readonly userId = input.required<string>();
  protected readonly user = httpResource<User>(() => "/api/users/" + encodeURIComponent(this.userId()));
}
```

Read `value()` only behind `hasValue()`: it throws while the resource is in error.
