# Standards

A standard is a directory that carries everything needed to audit against it:

```
standards/<family>/<id>/
  manifest.json      machine-readable requirements, applicability, parameters
  standard.md        normative text
  audit.md           how to audit, including what a human or agent must judge
  remediation.md     how to fix, and what to preserve while fixing
  reference/         one implementation that satisfies the standard
  examples/          compliant, non-compliant and ambiguous cases
```

`manifest.json` is validated against `standards/schemas/standard-manifest.schema.json` by
`bulkness standards validate`. A shipped standard that fails its own schema is a packaging
error, not a style choice.

## Requirement records

Every requirement in a manifest declares:

| Field | Meaning |
| --- | --- |
| `id` | stable identifier, never reused |
| `title` | short statement |
| `level` | `MUST`, `SHOULD`, `MAY` |
| `class` | `deterministic`, `semantic`, `hybrid` |
| `applicability` | `always`, or `conditional` with `appliesWhen` |
| `verifyBy` | who verifies: `code`, `agent`, or both |
| `evidence` | what a claim must point at |
| `remediation` | what to do when it is violated |
| `section` | where the normative text explains it |

Normative force comes from `level`. A recommendation is a `SHOULD`; an example is an example
and carries no requirement id.

## General standards and profiles

A general standard describes properties any artifact of a family must have. A profile adds
requirements for one kind of artifact and never removes a general requirement. Auditing an
artifact that matches a profile means auditing both; passing the profile does not excuse a
general requirement.

A profile applies by declared applicability, not by directory. `skills/session-retro` matches
a skill whose name or stated purpose contains one of its terms, so a closeout named
`session-wrap-up` is in scope and a differently named skill is not.

## Versioning and maturity

Standards are versioned with the package. There is no separate standard version and no
compatibility promise yet: the package is `0.x`, and a requirement id is never reused even when
its meaning changes.

Maturity is declared per standard — `internal`, `experimental`, `preview`, `stable`,
`deprecated`. It is a statement to the reader, not a score, and nothing is computed from
coverage or line counts.

## Reference implementations

A reference implementation is one artifact that satisfies the standard. It is not the required
shape and not a template to copy. Two projects that satisfy the same standard may look
different; if a check only the reference implementation passes, that check is wrong and should
be reported.
