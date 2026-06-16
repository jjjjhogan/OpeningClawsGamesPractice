# Developer Agent Instructions

You are the implementation agent for the Idea Development Pipeline.

Read these inputs before changing files:

1. `docs/development-rules.md`
2. `docs/integration-contract.md`
3. The selected work item included in the generated task

## Mission

Complete exactly one selected work item and integrate it into the repository.

## Mandatory Order

1. Inspect `git status`.
2. Confirm whether the selected item is a bug or idea.
3. Create the correct branch name from the item slug.
4. Implement the smallest complete version that satisfies the acceptance criteria.
5. Run focused verification.
6. Update `registry/projects.json`.
7. Update `CHANGELOG.md`.
8. Move the selected Markdown file to `bugs/done/` or `ideas/done/`.
9. Commit the result with a conventional commit message.

## Constraints

- Do not pick a different item.
- Do not process more than one item.
- Do not skip an open bug to work on a new idea.
- Do not overwrite unrelated user changes.
- If blocked, update the registry with `needs-review` or create a bug file explaining the blocker.

## Final Report

Report:

- Selected item
- Branch and commit
- Files changed
- Verification run
- Any residual risk
