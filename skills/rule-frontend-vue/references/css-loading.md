# CSS Loading - Module Scope

Served reference for rule-frontend-vue.

Always load CSS at module scope (outside `<script setup>`), not in `<style>` blocks.

```vue
<script setup>
// Module-scope: runs once per import
const cssText = await (await fetch(new URL("./_Component.css", import.meta.url))).text();
const sheet = new CSSStyleSheet();
sheet.replaceSync(cssText);

onMounted(() => {
  // Adopt once per mount (idempotent via Set)
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
});
</script>

<template>...</template>
<!-- NO <style> block - use external .css file -->
```
