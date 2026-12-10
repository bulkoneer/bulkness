# Bulkness agent guide

You are auditing a project that declares Bulkness. Follow these instructions; do not
improvise a different audit.

## What Bulkness is

Bulkness is a set of written standards for agent instructions and agent skills, shipped as
an npm package with a command-line tool. The installed package version is the normative
source. Do not audit against your memory of the standard, against an older copy, or against
another project's rules.

## Discover what is installed

```bash
bulkness --version
bulkness standards list
```

`standards list` prints every standard the installed package carries, with its id, level
(`general` or `profile`), maturity, and summary. Ids look like `skills/general`,
`skills/session-retro`, `agents-md/general`.

## Choose the standard for the target

- A directory containing `SKILL.md` is audited against `skills/general` and against every
  profile standard whose applicability rule matches the skill.
- A project root, or a file named `AGENTS.md`, is audited against `agents-md/general`.
- A skill that matches no profile standard is audited against the general standard only.
  That is a legitimate outcome, not a failure.

`bulkness standards check --target PATH` selects the matching standards itself.

## Audit sequence

1. `bulkness standards check --target PATH --format json` — record the machine result.
2. `bulkness standards inspect <standard-id>` — read the normative text of every standard
   the target matched.
3. `bulkness standards audit-guide <standard-id>` — read the audit procedure.
4. Read the target files yourself. The tool checks structure; you judge meaning.
5. For every requirement reported as `indeterminate` with `performedBy: "agent"`, decide the
   outcome from the standard text and record the evidence you used.
6. Decide applicability for every conditional requirement. State the basis.
7. Report per requirement. Do not average requirements and do not invent a score.

## Outcome vocabulary

| Outcome | Use it when |
| --- | --- |
| `compliant` | the requirement is met and you can name the evidence |
| `non-compliant` | the requirement applies and is violated; name the location |
| `not-applicable` | the stated condition does not hold; name the basis |
| `indeterminate` | the information needed to decide is missing or unreadable |

Rules that bind you:

- Absence of evidence is `indeterminate`, never `compliant`.
- A requirement is not satisfied because the target "looks like" the reference implementation.
  The reference implementation is one example of compliance, not the required shape.
- Do not report a violation you cannot point to. Quote the file and the line or section.
- Do not widen the standard: report only requirements the standard declares.
- Do not hide a failing requirement inside a summary sentence.

## What to report

For each requirement: id, obligation level, outcome, evidence, and for a failing or
indeterminate requirement what to do next. Then state: the Bulkness version used, the
standards applied, the target fingerprint, and which outcomes came from the tool and which
from your judgement.

## Read-only

The audit does not modify the project. Do not edit files, do not reformat, do not create
directories, do not install anything, do not "improve" the target while checking it. If the
project declares a structure check or a quality command, running a read-only check command is
allowed; running a command that writes, formats, installs, or commits is not.

## Remediation is a separate operation

Fix things only after a human agrees. Before editing:

1. `bulkness standards remediation-guide <standard-id>` — read the remediation guidance.
2. Keep what is project-specific and useful. Do not replace a project's document with the
   reference implementation.
3. Make the smallest change that satisfies the requirement.
4. Re-run `bulkness standards check --target PATH --format json` and report the new result.

## Limits of the tool

Bulkness does not contact a language model. Requirements marked `semantic` are yours to
judge; requirements marked `hybrid` have a structural part checked by the tool and a
judgement part left to you. A green deterministic result does not mean the target is
compliant overall.
