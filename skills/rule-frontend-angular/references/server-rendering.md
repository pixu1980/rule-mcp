# Server rendering and hydration

Served reference for rule-frontend-angular.

- `provideClientHydration()` in the application providers. On v22+ it includes
  incremental hydration: `withIncrementalHydration()` is deprecated there and needed
  on v19-v21. `withNoIncrementalHydration()` opts out.
- Hydrate a heavy block on demand: `@defer (on viewport; hydrate on viewport)`.
- Server and client must render the same DOM. Read `window`, `document` or
  `localStorage` only inside `afterNextRender()` or an event handler.
