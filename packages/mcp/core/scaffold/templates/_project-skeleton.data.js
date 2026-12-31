/** Project-skeleton templates moved out of the web and React skill bodies. */

export const PROJECT_SKELETONS = {
  web: {
    name: "web",
    description: "Frontend project skeleton: config files, source layout and test structure",
    files: ["package.json", "tsconfig.json", "biome.json", ".env.example", ".gitignore", "index.html", "public/", "tests/unit/", "tests/integration/", "tests/setup.ts"],
    body: "## Project type\n\nFrontend-only single-page application with modern toolchain.\nGenerated projects must be production-ready, typed, testable, and easy to run in local and CI.\n\n## Generic frontend setup (not React-specific)\n\n- `package.json` with scripts: `dev`, `build`, `preview`, `test`, `test:coverage`, `lint`, `format`\n- `tsconfig.json` with strict mode\n- `biome.json` for formatting/linting\n- `.env.example` for environment variables\n- `.gitignore` with OS + Node entries\n- `index.html` entry point (for Vite-based projects)\n- `public/` directory for static assets\n\n## Test structure\n\n```\ntests/\n\u251C\u2500\u2500 unit/\n\u251C\u2500\u2500 integration/\n\u2514\u2500\u2500 setup.ts\n```\n\n## Apply standards\n\n- Testing: `rule-devops-testing`\n- Docker: `rule-devops-docker`\n- Accessibility: `rule-styleguide`\n- i18n: `rule-frontend-react`\n- Documentation: `rule-styleguide-markdown`\n\n## See also\n\n- [rule-mcp](../rule/SKILL.md) - Central skill index and dispatcher\n- [rule-toolchain-vite](../rule-toolchain-vite/SKILL.md) - Vite build tool\n- [rule-frontend-react](../rule-frontend-react/SKILL.md) - React setup\n- [rule-frontend-workers](../rule-frontend-workers/SKILL.md) - Off-main-thread JavaScript, INP and long-task budgets",
  },
  react: {
    name: "react",
    description: "React project skeleton: required libraries, folder structure, bootstrap steps and quality gates",
    files: [
      "src/main.tsx",
      "src/App.tsx",
      "src/routes/index.tsx",
      "src/pages/Home.tsx",
      "src/pages/NotFound.tsx",
      "src/components/Layout.tsx",
      "src/hooks/useHealth.ts",
      "src/services/api.ts",
      "src/types/api.ts",
      "src/utils/env.ts",
    ],
    body: "## Required libraries\n\n- `react`, `react-dom`\n- `react-router-dom` or `@tanstack/react-router`\n- `zod` for validation\n- `typescript`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`\n\n## Mandatory folder structure for React projects\n\n```\nsrc/\n\u251C\u2500\u2500 main.tsx                    # App entry point\n\u251C\u2500\u2500 App.tsx                     # Root component\n\u251C\u2500\u2500 routes/\n\u2502   \u2514\u2500\u2500 index.tsx               # Route definitions\n\u251C\u2500\u2500 pages/\n\u2502   \u251C\u2500\u2500 Home.tsx\n\u2502   \u2514\u2500\u2500 NotFound.tsx\n\u251C\u2500\u2500 components/\n\u2502   \u2514\u2500\u2500 Layout.tsx              # Shared layout wrapper\n\u251C\u2500\u2500 hooks/\n\u2502   \u2514\u2500\u2500 useHealth.ts            # Custom hooks\n\u251C\u2500\u2500 services/\n\u2502   \u2514\u2500\u2500 api.ts                  # Typed API layer\n\u251C\u2500\u2500 types/\n\u2502   \u2514\u2500\u2500 api.ts                  # API contracts\n\u2514\u2500\u2500 utils/\n    \u2514\u2500\u2500 env.ts                  # Environment helpers\n```\n\n## Step-by-step\n\n### Step 1 - App bootstrap\n\n- `src/main.tsx` mounts app with `BrowserRouter`\n- `src/routes/index.tsx` defines base route table\n- Include at least `Home` and `NotFound` pages\n\n### Step 2 - Typed API layer\n\n- `src/services/api.ts` exposes typed API helpers\n- `src/types/api.ts` defines API contracts\n- Validate critical payloads with `zod`\n\n### Step 3 - UI composition\n\n- `src/components/Layout.tsx` wraps page-level layout\n- `src/pages/Home.tsx` demonstrates service usage\n- `src/pages/NotFound.tsx` handles unknown routes\n\n## Quality gates\n\n- TypeScript strict mode enabled\n- Error boundary at root level\n- Separation: routes/pages/components/services/types\n- Never empty files or TODO placeholders",
  },
};
