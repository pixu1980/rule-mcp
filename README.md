# rule-mcp

**An MCP server for multi-agent orchestration: intercom channels between live agents, a team roster with trust thresholds, planning, impersonation and handoff. It also serves deterministic skills, styleguides and guardrails to any AI coding agent, and routes a free-text request without calling an LLM.**

An MCP server for multi-agent orchestration: intercom channels between live agents, a team roster with trust thresholds, planning, impersonation and handoff. It also serves deterministic skills, styleguides and guardrails to any AI coding agent, and routes a free-text request without calling an LLM.

- **Node 24+**
- **89 skills**
- **117 tools**
- **207 resources**
- **14 prompts**
- **22 slash commands**

[Documentation site](https://pixu1980.github.io/rule-mcp/) [Get started](docs/01-getting-started.md) [Browse reference](docs/README.md)

## How it works

1. **Route.** The router reads a free-text request and selects a skill or an area hub.
2. **Serve.** The skill gives its evidence as MCP tools, resources, and prompts.
3. **Validate.** Deterministic guardrails check the generated code before you keep it.

## Orchestration and intercom

rule-mcp coordinates live agents as well as serving skills:

- **Intercom channels.** `intercom_peers` discovers live sessions, and `intercom_send` carries messages between them. Chat + sidecar pairs use the same channel, with the file outbox fallback when a host has none.
- **Planning and impersonation.** `/rule-planning`, `/rule-persona` and the persona roles plan work and keep a role active across a session.
- **Handoff and handon.** `/rule-handoff` persists a session handoff and commits pending work; `/rule-handon` verifies it and resumes the next session.
- **Team roster and trust thresholds.** Team setup reserves a lead and members, assigns steps, and records submissions and verdicts. Zero trust gates sends and roster changes through [`.pi/intercom-trust.json`](docs/adr/358-intercom-zero-trust-model-and-defaults.md) with `strict` (3/3/3), `balanced` (1/2/3) and `permissive` (1/1/2) presets. Spawned subagents inherit the parent level (ADR 358).

## Usage example

Call the router tool with one free-text request:

```json
{ "tool": "rule_tool", "arguments": { "prompt": "Add a dark mode toggle to a React header" } }
```

The answer names the skill and the sections to read next (excerpt):

```json
{
  "route": "rule-frontend-react",
  "confidence": 1,
  "sections": ["Guardrails", "Required libraries", "React ↔ store-and-signals mapping", "Complete Example: TodoApp", "React Performance"],
  "next_tools": ["rule_tool_check", "rule_tool_search", "rule_tool_compress", "rule_tool_styleguide"]
}
```

## Start here

### [Getting started](docs/01-getting-started.md)

Install the server and connect your agent.

### [Reference](docs/README.md)

Read about the architecture, the guardrails, the CLI, and the environment variables.

### [Surface map](docs/21-surface-map.md)

Find every command, tool, and skill in one generated table.

## Project

The workspace root is `rule-mcp-workspace` and it is private. There is no npm package. The documentation site comes from these Markdown files and is published with GitHub Pages at <https://pixu1980.github.io/rule-mcp/>. The server has no LLM dependency.

[MIT](LICENSE) - [Contributing](CONTRIBUTING.md) - [Governance](GOVERNANCE.md) - [Code of Conduct](CODE_OF_CONDUCT.md) - [Maintainers](MAINTAINERS.md) - [Security](SECURITY.md)

## What the server does

An MCP server for multi-agent orchestration: intercom channels between live agents, a team roster with trust thresholds, planning, impersonation and handoff. It also serves deterministic skills, styleguides and guardrails to any AI coding agent, and routes a free-text request without calling an LLM. No model is called to route, to serve or to validate, so the same request returns the same answer at no token cost. What the server records stays in one directory on the machine, with an off switch, and it sends the prompt nowhere else.
