# Rspack dev server (`allowedHosts`)

Install `@rspack/dev-server` in 2.x; `@rspack/cli` no longer depends on it:

```bash
pnpm add -D @rspack/dev-server
```

`devServer.allowedHosts` controls which host names may reach the dev server.
The default `"auto"` allows `localhost`, the configured host and the web socket
host. An explicit list keeps other names out; a leading dot matches subdomains:

```javascript
export default {
  devServer: {
    allowedHosts: ["app.example.test", ".preview.example.test"],
  },
};
```

Never set `"all"`: it skips host checking and exposes the server to DNS
rebinding. The exposed-dev-server policy lives in `rule-toolchain`.
