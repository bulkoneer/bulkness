# How to audit AGENTS.md

Read this file when someone asks whether the project's agent instructions comply with Bulkness. You do not need to know how the package is built.

## Before you start

1. `npx bulkness version` — report the version you are auditing against.
2. `npx bulkness standards list` — the applicable standard for instruction files is `agents-md/general`.
3. Audit is read-only. Do not edit the file, do not fix findings during the audit, do not reformat.

## Step 1 — formal checks

```bash
npx bulkness standards check agents-md/general --target <path-to-AGENTS.md-or-project-root> --format json
```

The command returns one JSON object conforming to [`../../schemas/check-result.schema.json`](../../schemas/check-result.schema.json). It resolves applicability of conditional requirements and records the basis. Treat the outcomes as input: do not reclassify without new evidence.

Passing the formal part means the file is well-formed, in budget, link-clean, and free of credentials and host paths. It says nothing yet about whether the instructions are good.

## Step 2 — judgement requirements

Answer each question from the file and from the project, and record what you read.

| Requirement | The question you answer |
| --- | --- |
| `agents-md-purpose-stated` | Can an agent tell from the opening what the file governs and for whom? |
| `agents-md-nested-scope-declared` | For each nested instruction file: what area does it narrow, and what does it add rather than repeat? |
| `agents-md-instructions-actionable` | Which passages would not change an agent's behaviour if deleted? |
| `agents-md-no-conflicting-rules` | Are there two instructions that cannot both be followed, including a root rule and a nested exception? |
| `agents-md-currentness` | Does every named script, tool, file, or command still exist and behave as described? |
| `agents-md-project-specificity-preserved` | Do the rules match the project's real conventions in its scripts, configuration, and code, or have they been flattened to generic advice? |
| `agents-md-no-live-task-state` | Does the file carry current tasks, statuses, or plans that a tracker owns? |
| `agents-md-context-cost-justified` | Which sections cost context and change nothing? |
| `agents-md-progressive-disclosure` | Is long reference detail loaded always when some tasks never need it? |

For `agents-md-currentness` you must actually look at the project: reading only the instruction file proves what it says, not what is true. Where you could not check a mechanism, report `indeterminate` and name what you would need.

## Step 3 — report

Report the standard and Bulkness versions, the audited target, and the findings grouped by outcome. For each violation give the requirement id, the evidence, and the concrete change from [`remediation.md`](remediation.md). For each unresolved item say what is missing.

Do not report a percentage or a quality score. Do not recommend restructuring the file into a particular template: this standard does not require one. Write in the language the person used.

## What the formal part cannot tell you

- A file inside the budget can still be mostly noise.
- A file with resolvable links can still describe mechanisms that no longer exist.
- A file with no secrets can still leak the author's machine through phrasing that only works there.
