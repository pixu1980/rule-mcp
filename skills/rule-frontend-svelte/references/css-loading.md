# CSS Loading in Svelte

Served reference for rule-frontend-svelte.

Use the `<style>` tag inside `.svelte` files for component-scoped CSS.
Svelte automatically scopes styles at compile time - rule-mcp rules still apply:
no CSS classes, only element + `[data-part]` selectors.

For shared/global CSS, import at module level:

```svelte
<script>
  // Import global styles (applied globally, use sparingly)
  import "../styles/_base.css";
</script>
```

**No `adoptedStyleSheets` needed in Svelte** - the framework handles CSS scoping natively.
