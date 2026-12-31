/** Routing prompts added by the rule-devops router plan: one per leaf plus a leaked .env prompt for the router. */

/** @type {Array<{ prompt: string, expect: string, area: string, exact?: boolean, note?: string }>} */
export const DEVOPS_ROUTING_CORPUS = [
  {
    prompt: "container setup with dockerfile multi-stage build",
    expect: "devops-docker",
    area: "devops",
    note: "routes to the Docker leaf without naming the skill",
  },
  {
    prompt: "preview app per merge request pipeline",
    expect: "devops-deploy-preview",
    area: "devops",
    note: "routes to the deploy-preview leaf without naming the skill",
  },
  {
    prompt: "observability slo traces metrics",
    expect: "devops-observability",
    area: "devops",
    note: "routes to the observability leaf without naming the skill",
  },
  {
    prompt: "test configuration with coverage thresholds",
    expect: "devops-testing",
    area: "devops",
    note: "routes to the testing leaf without naming the skill",
  },
  {
    prompt: "devops available skills index leaked .env",
    expect: "rule-devops",
    area: "devops",
    exact: true,
    note: "a leaked .env prompt reaches the router, not a leaf",
  },
];
