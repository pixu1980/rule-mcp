# Parcel package.json fields

## Scripts

```json
{
  "scripts": {
    "dev": "parcel src/index.html --host 127.0.0.1 --no-cors --port 3000",
    "build": "parcel build src/index.html",
    "preview": "parcel build src/index.html && pnpm dlx serve dist"
  }
}
```

## Targets and inlining

```json
{
  "source": "src/index.html",
  "browserslist": "> 0.5%, last 2 versions, not dead",
  "targets": {
    "default": { "distDir": "dist" }
  },
  "@parcel/transformer-js": {
    "inlineEnvironment": ["SENTRY_*"]
  }
}
```

Keep `parcel` pinned exactly in `devDependencies` (`pkg-exact-versions`) and never
add a top-level `engines` field (`pkg-no-engines`). Use `browserslist` and
`targets` for environments, with a nested `targets.<name>.engines` only when a
named target needs its own environment.
