# Parcel CI with the cache restored

Cache `.parcel-cache` between runs so `parcel build` stays incremental.

```yaml
build:
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      with:
        persist-credentials: false
    - uses: pnpm/action-setup@73e46992e05b19abd31f2f3c20e0e7370d762115 # v6.1.1
      with:
        version: 11.25.0
    - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
      with:
        node-version: "24"
        cache: "pnpm"
    - uses: actions/cache@55cc8345863c7cc4c66a329aec7e433d2d1c52a9 # v6.1.0
      with:
        path: .parcel-cache
        key: parcel-${{ runner.os }}-${{ hashFiles('pnpm-lock.yaml') }}
        restore-keys: parcel-${{ runner.os }}-
    - run: pnpm install --frozen-lockfile
    - run: pnpm exec parcel build src/index.html --no-source-maps
```

Add `--no-source-maps` when the deploy must not publish source maps, or drop it
when the project ships them. Use `--reporter @parcel/reporter-bundle-analyzer`
when bundle size regresses.
