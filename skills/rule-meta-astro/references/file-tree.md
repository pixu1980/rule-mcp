# File Tree Convention

```
src/
├── pages/
│   ├── index.astro
│   └── settings.astro
├── components/
│   ├── TodoList/
│   │   ├── index.js                 <- Barrel
│   │   ├── _TodoList.astro          <- Astro component (.astro)
│   │   ├── _TodoList.css            <- External CSS
│   │   └── _TodoList.client.js      <- Client-side JS (island)
│   └── TodoItem/
│       ├── index.js
│       ├── _TodoItem.astro
│       ├── _TodoItem.css
│       └── _TodoItem.client.js      <- Client island
├── layouts/
│   ├── _BaseLayout.astro
│   └── _BaseLayout.css
└── styles/
    ├── index.css
    ├── _base.css
    └── _tokens.css
```
