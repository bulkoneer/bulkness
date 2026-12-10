# How to audit a session-retro skill

This profile is audited together with [`skills/general`](../general/standard.md). Read the general audit guide first: [`../general/audit.md`](../general/audit.md). The steps below are what this profile adds.

## Step 0 — confirm the profile applies

```bash
npx bulkness standards list
npx bulkness standards check skills/session-retro --target <path-to-skill-directory> --format json
```

The profile applies when the skill's name or stated purpose contains one of the terms in [`manifest.json`](manifest.json). If the skill closes sessions but does not match the terms, say so: the general standard still applies, the profile does not, and that is a fact about the skill's naming, not a pass.

## Step 1 — formal part

Run the check for this profile and for the general standard. Both results are input data. A profile result never replaces the general one: a skill can satisfy every profile requirement and still fail `skill-result-declared`.

The check resolves applicability of `retro-structure-checkpoint` for you and records the basis. Do not re-derive it without evidence.

## Step 2 — judgement requirements

For each requirement below, decide the outcome from the skill text and record what you read.

| Requirement | The question you answer |
| --- | --- |
| `retro-outcome-reconstruction` | Does the declared opening step actually read artefacts — requested work, current files, version-control state — rather than announce "review the session"? |
| `retro-distinguish-outcome-classes` | Are finished, accepted, and unfinished kept apart, and does unfinished work have a stated destination? |
| `retro-no-invented-context` | Does the procedure say what to do with information that cannot be recovered? |
| `retro-applied-skills-inventory` | Does the declared review distinguish procedures actually run from procedures merely mentioned? |
| `retro-causal-attribution` | Does the procedure require an established cause before editing another procedure, and does it distinguish a bad rule from an unexecuted rule? |
| `retro-fix-at-decision-point` | Does it direct corrections to the earlier decision point rather than to an appended warning? |
| `retro-claims-tied-to-evidence` | Would the report this procedure produces name the artefact and the conditions behind each conclusion? |
| `retro-no-session-log` | Where does the output go — an existing carrier, or a new journal? |
| `retro-closeout-report` | Does the declared closing report cover changes, checks, open items, and unavailable actions? |
| `retro-read-only-closeout` | Does the procedure state that it grants no commit, push, tag, or publication rights? |
| `retro-structure-checkpoint` | When applicable: does the procedure run the project's structure check and separate new violations from worsened and reduced debt? |
| `retro-unperformed-check-recorded` | Does it record a check that could not run, with its reason? |
| `retro-privacy-before-write` | Is cleaning of secrets and personal paths placed before the first write, and does it cover temporary files? |

Absence of evidence is not compliance: if the procedure is silent on a point, the outcome is `indeterminate` or `non-compliant` depending on whether silence itself breaks the requirement. Silence about a required decision rule breaks it.

## Step 3 — report

Report both standards with their versions and the Bulkness version. Group findings by outcome, name the evidence for each violation, and give the concrete change from [`remediation.md`](remediation.md). Answer in the language the person used.

## What this profile does not let you conclude

- A compliant retrospective procedure does not prove the session was good, only that the closeout procedure is usable as written.
- Reading the procedure does not prove an agent followed it. Without session evidence, behaviour claims stay `indeterminate`.
- A profile pass does not prove general compliance, and a general pass does not prove profile compliance.
