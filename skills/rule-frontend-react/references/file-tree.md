# File Tree Convention

Served reference for rule-frontend-react.

```
src/
├── index.html
├── index.jsx                        <- Entry point
├── components/
│   ├── TodoList/
│   │   ├── index.js                 <- Barrel
│   │   ├── _TodoList.jsx            <- Component (PascalCase + _ prefix)
│   │   ├── _TodoList.css            <- External CSS (co-located)
│   │   ├── _TodoList.consts.js      <- Constants (optional)
│   │   └── __tests__/
│   │       └── _TodoList.test.jsx
│   └── TodoItem/
│       ├── index.js
│       ├── _TodoItem.jsx
│       ├── _TodoItem.css
│       └── __tests__/
└── helpers/
    ├── index.js
    ├── _formatDate.js
    └── __tests__/
```

- Component folders: `PascalCase/`
- Non-component folders: `kebab-case/`
- Non-index files: `_PascalCase.ext` (components), `_kebab-case.ext` (utilities)
- Barrel: `index.js` in every folder
