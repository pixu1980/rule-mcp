# BMAD installation (verified 2026-10-21)

## Prerequisites

- **Node.js 20.12+** - required for the installer
- **Git** - recommended for version control
- **AI-powered IDE** - Claude Code, Cursor, Codex CLI, or similar

## Install

**Stable v6 (2026-10-21)** - the current stable line:

```bash
# Stable v6 (2026-10-21)
npx bmad-method install
```

**Preview v7 (2026-10-21)** - the preview line installed through skills:

```bash
# Preview v7 (2026-10-21)
npx skills add bmad-code-org/BMAD-METHOD
```

When prompted, select the **BMAD Method** module.

## Project structure after installation

```
your-project/
├── _bmad/                           # BMAD configuration
│   ├── agents/                      # Agent definitions
│   ├── workflows/                   # Workflow definitions
│   ├── tasks/                       # Task configurations
│   ├── scripts/                     # Resolution scripts
│   └── custom/                      # Custom overrides (empty by default)
├── _bmad-output/                    # Generated artifacts
│   ├── planning-artifacts/
│   │   ├── PRD.md
│   │   ├── architecture.md
│   │   └── epics/
│   ├── implementation-artifacts/
│   │   └── sprint-status.yaml
│   └── project-context.md
└── ...
```

## First step after install

```bash
bmad-help
```

BMAD-Help detects what is installed and guides you to the right starting point.
