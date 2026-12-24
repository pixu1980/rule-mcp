# pnpm in Docker

`pnpm fetch` needs only the lockfile and workspace file and fills the store, so
the dependency layer is reused until the lockfile changes.

```dockerfile
FROM node:24-slim
WORKDIR /app
RUN npm install -g pnpm@12.30.1
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm fetch --prod
COPY . .
RUN pnpm install --offline --frozen-lockfile --prod
```

For a workspace package that deploys as a self-contained tree:

```bash
pnpm --filter=<package> --prod deploy <target>
```

Set `nodeLinker: hoisted` in `pnpm-workspace.yaml` only when a tool needs a
hoisted layout. The Dockerfile itself follows `rule-devops-docker`.
