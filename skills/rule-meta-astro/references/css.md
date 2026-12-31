# CSS in Astro

Astro `<style>` tags are **scoped by default** - this is acceptable.
For shared styles, use `adoptedStyleSheets` or `@import` in a global stylesheet.

```astro
---
// Load external CSS (runs once at build time)
import "./_Component.css";
---
<!-- component markup -->

<!-- Also acceptable: scoped <style> for component-specific rules -->
<style>
  [data-part="item"] {
    border-bottom: 1px solid var(--color-border);
  }
</style>
```
