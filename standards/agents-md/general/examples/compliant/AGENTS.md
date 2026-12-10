# Repository instructions

This file governs the whole repository and applies to agents editing it.

## Before you change anything

Read the module's own README if it exists. Where a module README states a rule that differs from this file, the module rule wins inside that module.

## Rules that bind every change

- Every change to `api/` must include the matching change to `api/schema.json` in the same commit.
- Tests are part of the change that needs them. A change to behaviour without a test change is reported as incomplete, not as done.
- Do not add a runtime dependency without stating why the existing dependencies cannot do the job.
- Keep line endings and formatting as the repository already has them; do not reformat files the change did not touch.

## Commands

- `npm run quality` — the gate to run before reporting work as done.
- `npm run build` — produces `dist/`, which is generated and never edited by hand.

## Escalate instead of deciding

Schema changes, dependency upgrades, deletion of migrations, and any publish or push.

## Not in this file

Current tasks and release schedules live in the tracker. Deployment details live in the runbook.
