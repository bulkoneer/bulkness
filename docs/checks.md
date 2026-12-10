# Checks and results

## Three classes of requirement

| Class | Decided by | Why |
| --- | --- | --- |
| `deterministic` | code | presence, naming, bounds, link resolution, budget, repeated blocks, secret-shaped values, host paths |
| `semantic` | the agent | whether a description states when to use the skill, whether a procedure is executable, whether claims are tied to evidence |
| `hybrid` | code for the structural part, then the agent | a section named "Report" is decidable; whether it delivers the required content is not |

Two rules hold this split honest:

- A deterministic check must not be faked with a keyword test for meaning. If meaning decides
  it, it is `semantic`.
- The tool must not call a model to decide a judgement. It reports `indeterminate` and names
  the guide the agent must read.

## Evidence

A claim names a location: a file with a line or section, a command output, or a hash. Locators
are relative to the project root, so a report does not carry a machine's directory layout.
Secret detection reports the line and the kind of value, never the value itself.

The target fingerprint is a hash over the relative paths and contents of the audited tree. It
lets a re-audit prove that the same bytes were examined.

## Outcomes

| Outcome | Meaning | Extra fields |
| --- | --- | --- |
| `compliant` | met, with evidence | `evidence` |
| `non-compliant` | applies and violated | `evidence`, `finding`, `remediation` |
| `not-applicable` | the declared condition does not hold | `applicabilityBasis` |
| `indeterminate` | not enough information, or judgement outstanding | `guide` when `performedBy` is `agent` |

There is no percentage, no letter grade and no quality score. A summary counts records; it does
not rank the project.

## The result schema

`standards/schemas/check-result.schema.json` defines the shape above. The tool validates every
result against it before printing, so a malformed result is an internal error rather than
silently wrong output.

## Limits of the current checks

Deterministic checks cover structure, not meaning. A skill can pass every deterministic check
and still be useless: its procedure may be unexecutable, its boundaries unstated, its
description wider than its body. Those are `semantic` requirements, and they stay open until
an agent resolves them. A green deterministic result is not a pass.
