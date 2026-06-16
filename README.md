# Idea Development Pipeline

Drop a project idea into `ideas/inbox/` as a Markdown file. The workflow turns the next actionable file into an agent task, pushes it through planning, implementation, validation, and integration, then updates the local registry.

This is modeled after the autonomous OpenClaw game-development pipeline pattern: bugs first, one item per cycle, strict project rules, registry updates, changelog updates, and git branches for every change.

## Quick Start

1. Copy `ideas/_template.md` into `ideas/inbox/`.
2. Fill in the project idea.
3. Run:

```powershell
.\idea-dev-pipeline\scripts\New-AgentTask.ps1
```

4. Give the generated `.pipeline/current-task.md` to Codex/OpenClaw as the task prompt, or start a new agent session with that file as context.
5. The agent follows `prompts/developer-agent.md` and integrates exactly one item.

## Workflow

1. Bugs first: if `bugs/open/` contains Markdown files, the first alphabetical bug is selected.
2. Otherwise, the first alphabetical idea from `ideas/inbox/` is selected.
3. The selected item is combined with the rules and integration contract into `.pipeline/current-task.md`.
4. The agent creates a branch, implements the work, runs verification, updates registry and changelog, and moves the source Markdown into the appropriate completed folder.

## Folders

- `ideas/inbox/`: new project ideas waiting for development.
- `ideas/active/`: ideas currently being worked.
- `ideas/done/`: integrated ideas.
- `bugs/open/`: defects or integration failures that must be fixed before new ideas.
- `bugs/done/`: resolved bugs.
- `games/`: integrated browser-playable game projects.
- `docs/`: standing rules and integration requirements.
- `prompts/`: reusable agent instructions.
- `registry/projects.json`: source of truth for integrated projects.
- `CHANGELOG.md`: human-readable history of completed work.
- `.pipeline/`: generated task files and transient workflow state.

## Operating Rule

Only one Markdown item moves through the pipeline at a time. If a bug exists, no new idea work starts until the first bug is resolved.

## Integrated Projects

- [Corgi Solitaire](games/solitaire/) - a browser-playable Klondike solitaire game with corgi card backs, timer, restart/give-up flow, and local top-10 scores.
