# Session Retrospective Standard (`skills/session-retro`), 0.1.0

Profile standard for a skill that closes a working session: the wrap-up that decides what is finished, what was learned, and what stays open.

This profile **adds** requirements to [`skills/general`](../general/standard.md). Auditing a session-retro skill means auditing the general standard and this profile; passing this profile does not excuse a general requirement, and a profile finding is not a general finding.

Applicability is decided by the skill's name and stated purpose, not by the directory it lives in: a skill is in scope when its name or purpose contains one of the terms declared in [`manifest.json`](manifest.json) (`applicability.match.patterns`). A session-closing skill that does not match those terms is audited against the general standard only, and the auditor SHOULD say so.

**Provenance.** The requirements restate the publisher's own session-closeout practice and the retrospective procedures used in production projects, in English and in generalised form. They deliberately do not import any project's tool names, service names, directory layout, or version-control commands as obligations.

Keywords follow RFC 2119 / RFC 8174. Declared limits and term lists used by automated checks are in [`manifest.json`](manifest.json) (`parameters`).

## Reconstruct the outcome

### `retro-outcome-reconstruction` — MUST (hybrid)

The procedure MUST begin by reconstructing what actually happened from artefacts: the work that was requested, the current state of the files, and the state of version control. Recollection of the conversation is not an artefact.

The automated part confirms that the procedure declares such an opening step (a section whose heading matches `parameters.outcomeStepTerms`). The auditor decides whether the declared step really reads artefacts or merely announces itself.

Remediation: add an opening step that reads the requested work, the current files, and the version-control state, and separates them from recollection.

### `retro-distinguish-outcome-classes` — MUST (semantic)

The procedure MUST keep three classes apart: work finished, work explicitly accepted by the person, and work left unfinished. Completing work is not acceptance, and "the session ended" is not completion.

Verify: read the procedure and check that each class is named and that unfinished work has an explicit destination. Evidence: the skill file plus a review note. Remediation: name the three classes and give unfinished work an explicit place.

### `retro-no-invented-context` — MUST (semantic)

The procedure MUST NOT fill a gap in the record with a plausible reconstruction presented as fact. An absent decision is reported as absent.

Verify: check whether the procedure tells the agent what to do with information it cannot recover. Evidence: the skill file plus a review note. Remediation: state that an unrecoverable decision stays an open question.

## Review what was applied

### `retro-applied-skills-inventory` — SHOULD (hybrid)

The procedure SHOULD review the procedures and helpers genuinely used in the session, with the friction observed for each. Reading another skill's file as reference material is not applying it.

The automated part confirms that the procedure declares such a review (a section whose heading matches `parameters.appliedSkillsTerms`). The auditor decides whether the declared review distinguishes applied from merely mentioned.

Remediation: add a step that lists the procedures actually run, with observed friction, and states that a mentioned procedure is not an applied one.

### `retro-causal-attribution` — MUST (semantic)

An edit to a procedure MUST be justified by a cause established from artefacts. A rule that was simply not followed is not a defective rule, and repeating the prohibition is not a fix. A one-off external failure with no observed workaround is not a defect either.

Verify: check that the procedure distinguishes a wrong or missing instruction from an unexecuted instruction, and that it forbids editing on impression. Evidence: the skill file plus a review note. Remediation: require the causal link before the edit.

### `retro-fix-at-decision-point` — SHOULD (semantic)

A correction SHOULD change the earlier check, order, route, signal, or fallback that would have prevented the failure. Appending a warning paragraph at the end of a procedure does not replace a working prevention.

Verify: check whether the procedure directs edits to the point where the decision is made. Evidence: the skill file plus a review note. Remediation: replace the appended warning with a change to the earlier step.

## Evidence discipline

### `retro-claims-tied-to-evidence` — MUST (semantic)

Every conclusion MUST name the artefact it rests on and the conditions under which it was observed — version, revision, environment, or scope where those matter. A conclusion from a single unobserved inference is labelled as an inference. A technical pass proves the technical part only.

Verify: sample conclusions the procedure would produce and check that each names its source and conditions. Evidence: the skill file plus a review note, and a hash or revision where the claim is about state. Remediation: require the source and conditions with each conclusion.

### `retro-no-session-log` — SHOULD (semantic)

The retrospective SHOULD NOT create a transcript copy, a terminal log, or a growing session journal. Findings go to the carriers the project already has.

Verify: check where the procedure says its output goes. Evidence: the skill file plus a review note. Remediation: redirect output to existing carriers and forbid a new log.

### `retro-privacy-before-write` — MUST (semantic)

Secrets, personal paths, private hostnames, and identifiers that the project does not publish MUST be removed before anything is written, including into temporary or ignored files. Cleaning happens before the write, not before the commit.

Verify: check that the procedure places cleaning before any write and covers temporary material. Evidence: the skill file plus a review note. Remediation: state the cleaning step before the first write.

## Closeout report

### `retro-closeout-report` — MUST (hybrid)

The procedure MUST end with a report that states: what changed and where, which checks were performed, what remains open and why, and what could not be done.

The automated part confirms that the procedure declares a closing report section (a heading matching `parameters.closeoutReportTerms`). The auditor decides whether the declared report covers the four contents.

Remediation: add a closing section with changes and locations, checks performed, open items with reasons, and unavailable actions.

### `retro-read-only-closeout` — MUST (semantic)

Running a retrospective MUST NOT by itself authorise commit, push, tag, release, or publication. Those actions need a separate instruction, and the procedure MUST say so.

Verify: check the procedure's statement about version-control and publication rights. Evidence: the skill file plus a review note. Remediation: state that the retrospective grants no such rights.

## Project checkpoints

### `retro-structure-checkpoint` — MUST (hybrid, conditional)

When the project that owns the skill provides a repository structure check, the closeout MUST run it and read its findings, distinguishing new violations from worsened and from reduced recorded debt, and treating new violations as findings of the session.

The condition is evaluated by code: the project provides such a check when its root contains a configuration file whose name contains one of `parameters.structureCheckFileSubstrings`, or declares a script whose name or command contains one of `parameters.structureCheckScriptSubstrings`. When the condition does not hold, the requirement is `not-applicable` with that basis recorded.

The automated part decides applicability; the auditor decides whether the procedure actually runs the check and reads its findings rather than mentioning it.

Remediation: add a closeout step that runs the project's check and separates new violations, worsened debt, and reduced debt.

### `retro-unperformed-check-recorded` — SHOULD (semantic)

When a check the procedure relies on cannot run, the procedure SHOULD record it as unperformed with its reason and continue. Silence about an unavailable check is not a pass.

Verify: check that the procedure states this behaviour. Evidence: the skill file plus a review note. Remediation: require reporting the unavailable check with its reason.

## What this profile does not require

- It does not require a specific retrospective format, heading set, or document length.
- It does not require the retrospective to improve any procedure: it requires that a proposed change have an established cause.
- It does not require running tests, benchmarks, or models that the project does not have.
- It does not require a session log, a metrics table, or a numeric score of the session.
