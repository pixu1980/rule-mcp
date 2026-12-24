# .parcelrc when a custom transformer earns it

Create `.parcelrc` only when the default pipeline cannot do the job; most projects
need no configuration file.

```json
{
  "extends": "@parcel/config-default",
  "transformers": {
    "*.svg": ["@parcel/transformer-svg-react"]
  }
}
```

- `.parcelrc` is JSON5 and should extend `@parcel/config-default` to keep the
  built-in pipeline.
- Keep a shipped file byte-for-byte by mapping its glob to
  `@parcel/transformer-raw`:

```json
{
  "extends": "@parcel/config-default",
  "transformers": {
    "*.png": ["@parcel/transformer-raw"]
  }
}
```
