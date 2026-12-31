/** Labeled pairs for the six new rule-devops-docker guardrails (existing two pairs stay in guardrail-corpus.mjs). */

const SKILL = "rule-devops-docker";
const DOCKERFILE = "Dockerfile";
const BODY = "skills/rule-devops-docker/SKILL.md";

/** @type {Array<{rule: string, skill: string, label: "bad"|"good", fileName: string, why: string, code: string}>} */
export const DEVOPS_DOCKER_CORPUS = [
  {
    rule: "docker-pinned-base-image",
    skill: SKILL,
    label: "bad",
    fileName: DOCKERFILE,
    why: "the base image uses the floating latest tag",
    code: "FROM node:latest AS build\nRUN pnpm build\n",
  },
  {
    rule: "docker-pinned-base-image",
    skill: SKILL,
    label: "good",
    fileName: DOCKERFILE,
    why: "the base image pins the Node major and alpine variant",
    code: "FROM node:22-alpine AS build\nRUN pnpm build\n",
  },
  {
    rule: "docker-multistage-runtime",
    skill: SKILL,
    label: "bad",
    fileName: DOCKERFILE,
    why: "a single stage runs the build toolchain and ships it",
    code: 'FROM node:22-alpine\nWORKDIR /app\nCOPY . .\nRUN pnpm install --frozen-lockfile && pnpm build\nCMD ["node", "dist/server.js"]\n',
  },
  {
    rule: "docker-multistage-runtime",
    skill: SKILL,
    label: "good",
    fileName: DOCKERFILE,
    why: "the runtime stage only copies the built output",
    code: 'FROM node:22-alpine AS build\nRUN pnpm build\nFROM node:22-alpine AS runtime\nCOPY --from=build /app/dist ./dist\nUSER app\nCMD ["node", "dist/server.js"]\n',
  },
  {
    rule: "docker-owner-named",
    skill: SKILL,
    label: "bad",
    fileName: BODY,
    why: "a delegating section names no owner skill",
    code: "## See also\n\n- [Docker docs](https://docs.docker.com)\n",
  },
  {
    rule: "docker-owner-named",
    skill: SKILL,
    label: "good",
    fileName: BODY,
    why: "the delegating section names the owning skill",
    code: "## See also\n\n- [rule-devops-observability](../rule-devops-observability/SKILL.md)\n",
  },
  {
    rule: "dockerignore-hardening",
    skill: SKILL,
    label: "bad",
    fileName: ".dockerignore",
    why: "the ignore file omits secrets and build residue",
    code: "node_modules/\n",
  },
  {
    rule: "dockerignore-hardening",
    skill: SKILL,
    label: "good",
    fileName: ".dockerignore",
    why: "the ignore file excludes secrets and build residue",
    code: "node_modules/\ndist/\ncoverage/\n.git/\n.env*\n!.env.example\n*.log\n.DS_Store\n",
  },
  {
    rule: "docker-no-build-secrets",
    skill: SKILL,
    label: "bad",
    fileName: DOCKERFILE,
    why: "the Dockerfile bakes a literal token into the image",
    code: "FROM node:22-alpine\nENV NPM_TOKEN=ghp_literalSecret\n",
  },
  {
    rule: "docker-no-build-secrets",
    skill: SKILL,
    label: "good",
    fileName: DOCKERFILE,
    why: "the secret arrives through a build-time secret mount",
    code: "FROM node:22-alpine\nRUN --mount=type=secret,id=npmrc pnpm install --frozen-lockfile\n",
  },
  {
    rule: "compose-hardening",
    skill: SKILL,
    label: "bad",
    fileName: "docker-compose.yml",
    why: "compose runs privileged and mounts the Docker socket",
    code: "services:\n  app:\n    privileged: true\n    volumes:\n      - /var/run/docker.sock:/var/run/docker.sock\n",
  },
  {
    rule: "compose-hardening",
    skill: SKILL,
    label: "good",
    fileName: "docker-compose.yml",
    why: "compose pins the image, drops root and restarts safely",
    code: 'services:\n  app:\n    image: registry.example.com/app:1.2.3\n    restart: unless-stopped\n    user: "1000:1000"\n',
  },
];
