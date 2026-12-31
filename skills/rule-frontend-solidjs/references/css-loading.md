# CSS Loading Pattern

Served reference for rule-frontend-solidjs.

```jsx
// Module-level: fetch once
const cssText = await (await fetch(new URL("./_Component.css", import.meta.url))).text();
const sheet = new CSSStyleSheet();
sheet.replaceSync(cssText);

export function Component() {
  onMount(() => {
    // Adopt once
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  });
  // ...
}
```
