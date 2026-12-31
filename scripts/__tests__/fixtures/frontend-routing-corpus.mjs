/** Routing prompts added by the rule-frontend router plan: one per frontend leaf plus a meta rendering prompt. */

/** @type {Array<{ prompt: string, expect: string, area: string, exact?: boolean, note?: string }>} */
export const FRONTEND_ROUTING_CORPUS = [
  {
    prompt: "angular standalone component with signals",
    expect: "frontend-angular",
    area: "frontend",
    note: "routes to the Angular leaf without naming the skill",
  },
  {
    prompt: "react component hooks state",
    expect: "frontend-react",
    area: "frontend",
    note: "routes to the React leaf without naming the skill",
  },
  {
    prompt: "solidjs fine grained reactivity createSignal",
    expect: "frontend-solidjs",
    area: "frontend",
    note: "routes to the SolidJS leaf without naming the skill",
  },
  {
    prompt: "svelte 5 runes state component",
    expect: "frontend-svelte",
    area: "frontend",
    note: "routes to the Svelte leaf without naming the skill",
  },
  {
    prompt: "vue 3 composition api component",
    expect: "frontend-vue",
    area: "frontend",
    note: "routes to the Vue leaf without naming the skill",
  },
  {
    prompt: "web workers offscreen canvas transferables",
    expect: "frontend-workers",
    area: "frontend",
    note: "routes to the workers leaf without naming the skill",
  },
  {
    prompt: "server side rendering with file based routing",
    expect: "rule-meta-nuxt",
    area: "meta",
    exact: true,
    note: "rendering with no framework named reaches the meta set, not the frontend router",
  },
];
