# File Tree Convention

Served reference for rule-frontend-svelte.

```
src/
├── index.html
├── main.js                          <- mount(App, target)
├── components/
│   ├── TodoList/
│   │   ├── index.js                 <- Barrel
│   │   ├── _TodoList.svelte         <- Svelte component (PascalCase + _ prefix)
│   │   ├── _TodoList.css            <- External CSS
│   │   └── __tests__/
│   └── TodoItem/
│       ├── index.js
│       ├── _TodoItem.svelte
│       ├── _TodoItem.css
│       └── __tests__/
└── stores/
    ├── index.js
    ├── _todos.svelte.js
    └── __tests__/
```
