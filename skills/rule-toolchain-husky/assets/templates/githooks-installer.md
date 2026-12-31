# Tracked `.githooks` plus an installer

Use this path when a repository wants no hook dependency and versioned hooks.

1. Track the hooks under `.githooks/` (`pre-commit`, `commit-msg`, `pre-push`) as
   POSIX shell scripts with `#!/bin/sh` and `set -e`.
2. Install one shim per hook into `.git/hooks/` from a small Node script wired
   into `"prepare"`:

   ```js
   import { mkdirSync, readdirSync, writeFileSync } from "node:fs";

   for (const hook of readdirSync(".githooks")) {
     mkdirSync(".git/hooks", { recursive: true });
     const shim = `#!/bin/sh\nexec "$(git rev-parse --show-toplevel)/.githooks/${hook}" "$@"\n`;
     writeFileSync(`.git/hooks/${hook}`, shim, { mode: 0o755 });
   }
   ```

3. Keep `core.hooksPath` unset. Git honors exactly one hooks path, so setting it
   per repository silences a global one; shims in `.git/hooks/` leave both
   chains intact.
