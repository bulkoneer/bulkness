# Agent guide

The canonical text an agent reads before auditing is shipped inside the package and printed by:

```bash
bulkness agent-guide
```

Read it from the installed package: the installed version is the normative source, and a copy
on a documentation site can be older.

## Summary of the procedure

1. `bulkness --version` and `bulkness standards list` — establish what is installed.
2. Pick the standard for the target: a directory with `SKILL.md` is audited against
   `skills/general` plus every matching profile; a project root or an `AGENTS.md` file is
   audited against `agents-md/general`. `bulkness standards check --target PATH` does this
   selection itself.
3. Run `bulkness standards check --target PATH --format json` and keep the machine result.
4. Read `bulkness standards inspect <id>` and `bulkness standards audit-guide <id>` for every
   standard that applied.
5. Judge every requirement reported as `indeterminate` with `performedBy: "agent"`, and decide
   applicability for conditional requirements, stating the basis.
6. Report per requirement with evidence. Do not average requirements and do not invent a score.

## Rules that bind the auditor

- Absence of evidence is `indeterminate`, never `compliant`.
- Matching the reference implementation is not the test; the reference is one compliant shape.
- Do not report a violation you cannot point to by file and line or section.
- Do not widen the standard: report only what it declares.
- The audit is read-only. Do not edit, reformat, install, commit, or "improve" during the audit.
- Remediation is a separate operation, started only after a human agrees, and it ends with a
  re-check.

## Why the tool refuses to judge everything

Bulkness does not contact a language model. A deterministic check must be repeatable, so it is
run by code. A judgement call must be explained, so it is left to the agent that will be
quoted for it. A requirement marked `hybrid` has its structural part decided by code and its
judgement part left open. This split is stated per requirement in the standard manifest.
