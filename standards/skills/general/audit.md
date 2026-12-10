# How to audit a skill against `skills/general`

Read this file when you have been asked to check a skill against Bulkness. You do not need to know how the package is built. Everything you need is in the installed package.

## Before you start

1. Confirm the installed version: `npx bulkness version`. Report that version to the person; the installed version is the normative source, not the newest one on the registry.
2. Confirm which standards apply: `npx bulkness standards list`. A skill is audited against `skills/general` and, when a profile standard matches the skill, against that profile as well. A profile adds requirements; it never replaces this standard.
3. Audit is read-only. Do not edit the skill, do not "fix" findings while auditing, do not change project configuration or dependencies. Remediation is a separate operation the person authorises.

## Step 1 — formal checks

Run:

```bash
npx bulkness standards check skills/general --target <path-to-skill-directory> --format json
```

The command returns one JSON object conforming to [`../../schemas/check-result.schema.json`](../../schemas/check-result.schema.json). Treat its findings as input data:

- Do not rewrite an outcome without new evidence.
- `indeterminate` with `performedBy: "code"` means the requirement needs judgement the tool does not make. You must resolve it in Step 2 or report it as unresolved.
- `not-applicable` carries `applicabilityBasis`. If you disagree with the basis, say so and give your evidence; do not silently reclassify.

## Step 2 — requirements that need judgement

For every requirement whose `class` is `semantic` or `hybrid`, decide the outcome yourself. Read the requirement text in [`standard.md`](standard.md) first, then look at the target.

For each one, record:

- the requirement id and the outcome (`compliant`, `non-compliant`, `not-applicable`, `indeterminate`);
- the evidence you actually looked at — file paths with the relevant part named, or a review note describing what you compared;
- for `non-compliant`, what is wrong in one or two sentences;
- for `indeterminate`, what is missing that would let you decide.

Absence of evidence is not compliance. If you did not look, write `indeterminate`.

## Step 3 — conditional requirements

A requirement marked `conditional` applies only when its `appliesWhen` condition holds for this target. Evaluate the condition against the project and record the basis either way:

- condition holds and the requirement is met → `compliant`;
- condition holds and it is not met → `non-compliant`;
- condition does not hold → `not-applicable` with the basis;
- condition cannot be evaluated → `indeterminate` naming what you would need.

## Step 4 — combine and report

Merge Step 1 and Step 2 into one answer for the person. The answer MUST contain:

- the standard and its version, and the Bulkness version used;
- the target that was audited;
- requirements grouped by outcome: violated, met, not applicable, unresolved;
- for each violated requirement: the requirement id, the evidence, and the concrete change recommended (see [`remediation.md`](remediation.md));
- for each unresolved requirement: what is missing.

Keep it compact and actionable. Do not produce a percentage score or a quality rating: this standard has no methodology for averaging requirements of different weight. Write in the language the person used, whatever language these materials are in.

## Limits of this audit

- Reading the skill proves what the skill says. It does not prove that an agent who ran the skill behaved as described. Where behaviour matters and you have no session evidence, report `indeterminate` rather than a claim.
- A technical pass proves the formal part only.
- This standard does not judge whether the skill's procedure is the best possible procedure, only whether it is usable and honest as written.
