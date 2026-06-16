# Development Rules

## Priority

1. Fix the first open bug in `bugs/open/`, alphabetical by filename.
2. If there are no bugs, implement the first idea in `ideas/inbox/`, alphabetical by filename.
3. Handle exactly one item per cycle.

## Scope

- Keep changes tightly scoped to the selected Markdown item.
- Do not refactor unrelated code.
- Prefer existing project conventions over new abstractions.
- Add tests or verification proportional to the risk.
- Document any skipped verification with the exact reason.

## Git

- Start from a clean understanding of `git status`.
- Create one branch per item:
  - Bugs: `fix/<slug>`
  - Ideas: `feature/<slug>`
- Use conventional commits:
  - `fix: resolve <slug>`
  - `feat: add <slug>`
- Do not discard unrelated user changes.

## Completion

An item is complete only when:

- Implementation is done.
- Verification has run or an explicit blocker is documented.
- `registry/projects.json` is updated for integrated projects.
- `CHANGELOG.md` is updated.
- The source Markdown file is moved to `ideas/done/` or `bugs/done/`.
