# File Tree Convention

Served reference for rule-frontend-vue.

```
src/
├── index.html
├── main.js                          <- Entry point (createApp)
├── components/
│   ├── TodoList/
│   │   ├── index.js                 <- Barrel
│   │   ├── _TodoList.vue            <- SFC (PascalCase + _ prefix)
│   │   ├── _TodoList.css            <- External CSS
│   │   └── __tests__/
│   └── TodoItem/
│       ├── index.js
│       ├── _TodoItem.vue
│       ├── _TodoItem.css
│       └── __tests__/
└── composables/
    ├── index.js
    ├── _useTodos.js
    └── __tests__/
```
