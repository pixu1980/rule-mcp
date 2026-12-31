# File Tree Convention

Served reference for rule-frontend-solidjs.

```
src/
├── index.html
├── index.jsx                         <- Entry point (render)
├── components/
│   ├── TodoList/
│   │   ├── index.js                  <- Barrel
│   │   ├── _TodoList.jsx             <- Component (PascalCase + _ prefix)
│   │   ├── _TodoList.css             <- External CSS
│   │   └── __tests__/
│   └── TodoItem/
│       ├── index.js
│       ├── _TodoItem.jsx
│       ├── _TodoItem.css
│       └── __tests__/
└── stores/
    ├── index.js
    ├── _todoStore.js
    └── __tests__/
```
