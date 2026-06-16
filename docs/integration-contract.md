# Integration Contract

Every integrated project must have an entry in `registry/projects.json`.

Required fields:

- `id`: stable kebab-case identifier.
- `title`: human-readable project name.
- `source`: original idea or bug Markdown path.
- `status`: `integrated`, `blocked`, or `needs-review`.
- `integrated_at`: ISO date, or `null` until complete.
- `summary`: one sentence describing what was added or fixed.
- `paths`: changed or created project paths.
- `verification`: commands run and results.

The registry is JSON and should remain machine-readable.
