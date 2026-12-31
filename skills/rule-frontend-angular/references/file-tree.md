# File Tree Convention

Served reference for rule-frontend-angular.

```
src/
├── index.html
├── main.ts                          <- bootstrapApplication
├── components/
│   ├── TodoList/
│   │   ├── index.ts                 <- Barrel
│   │   ├── _TodoList.component.ts   <- Component (PascalCase + _ prefix)
│   │   ├── _TodoList.component.css  <- External CSS
│   │   ├── _TodoList.consts.ts      <- Constants
│   │   └── __tests__/
│   │       └── _TodoList.component.spec.ts
│   └── TodoItem/
│       ├── index.ts
│       ├── _TodoItem.component.ts
│       ├── _TodoItem.component.css
│       └── __tests__/
└── services/
    ├── index.ts
    ├── _todo.service.ts
    └── __tests__/
```
