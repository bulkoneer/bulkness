# Instruction file for the ledger service

These instructions govern this repository and apply to any agent editing it. They are the always-loaded surface: everything here changes how an agent works in this repository. Detail that only some tasks need lives in linked documents.

## Working rules

- Run the quality gate before reporting work as done: `npm run quality`. Its scope and limits are in [docs/quality.md](docs/quality.md).
- Source, migrations, and test data for a module live in that module's directory. Do not place module fixtures in a shared root directory.
- Public API changes require updating the OpenAPI document in the same change; a change that updates one and not the other is incomplete.
- Do not commit generated files. The generated directory is produced by `npm run build` and is not a source of truth.
- Database access goes through the repository layer. A new direct SQL call in a handler is a finding, not a shortcut.

## Decisions an agent should not make alone

- Changing a public endpoint's contract.
- Changing dependency versions in the lockfile.
- Deleting a migration.
- Anything that publishes, tags, or pushes.

Ask, then act. Doing it and reporting it afterwards is not the same as asking.

## Where things are

- `src/` — service source.
- `db/migrations/` — forward-only migrations; never edit an applied migration.
- `docs/` — design notes and the quality gate description.

## Deliberate exceptions

- `tests/legacy/` keeps its own fixture layout because those tests are generated. The exception is recorded in the lint configuration with its reason; do not generalise it to other directories.

## What this file does not carry

Task status, sprint plans, and who is doing what live in the project's tracker. This file does not restate the architecture, does not list every npm script, and does not describe the deployment environment.
