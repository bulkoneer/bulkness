# Agent Skill Standard (`skills/general`), 0.1.0

Normative requirements for an agent skill: a small, versioned procedure a coding agent runs inside a project. This standard is general — it applies to skills for which no profile standard exists, and it always applies alongside any profile standard that matches.

A skill is a unit of engineering knowledge, not a program. The standard describes the properties a skill must have so that a different agent, in a different project, with no knowledge of where the skill came from, can find it, decide whether it applies, and carry out its procedure. It does not prescribe a runtime, a tool, a folder layout outside the skill directory, or a file format other than the one named here.

**Reference implementations and examples are illustrations of compliance, not the only permitted shape.** A skill may look substantially different from the reference and still comply. Compliance is judged against the requirements below, never against similarity to the reference.

Keywords follow RFC 2119 / RFC 8174: `MUST`, `MUST NOT`, `SHOULD`, `SHOULD NOT`, `MAY`. A `SHOULD` deviation is acceptable when the reason is recorded; a `MAY` is a choice, not a requirement.

Declared limits used by the automated checks live in [`manifest.json`](manifest.json) (`parameters`). A check MUST NOT depend on a limit that the manifest does not declare.

## Purpose and boundaries

### `skill-purpose-unambiguous` — MUST (semantic)

A skill MUST state the problem it solves in a way that distinguishes it from a neighbouring skill. If two skills in the same project would be chosen in the same situation for the same reason, at least one of them fails this requirement.

Verify: an agent reads the declared purpose of this skill and of its siblings and can say, from the text alone, which one to run in a named situation. Evidence: the skill file plus a review note naming the compared skills. Remediation: state the problem and the trigger for choosing this skill.

### `skill-boundaries-stated` — MUST (semantic)

A skill MUST state the responsibility it deliberately does not take on. A skill that claims to handle everything makes every other skill's boundary unverifiable.

Verify: the file names the neighbouring responsibility and where it lives. Evidence: the skill file plus a review note. Remediation: name the excluded responsibility and its owner.

### `skill-description-matches-body` — MUST (hybrid)

The description MUST promise exactly what the procedure delivers: nothing the procedure does not do, and nothing the procedure does that the description hides. The automated part confirms that both texts exist and are within the declared limits; the judgement of agreement belongs to the auditor.

Verify: compare the description with the procedure step by step. Evidence: the skill file plus a review note listing any promise without a matching step. Remediation: align the two texts.

### `skill-sibling-duplication-checked` — SHOULD (hybrid, conditional)

When the project contains other skills whose stated purpose overlaps this one, the overlap MUST be resolved: one skill owns the responsibility and the other points at it. The condition is evaluated against the project, not against the skill alone.

Verify: enumerate sibling skills, compare stated purposes, confirm one owner per responsibility. Evidence: both skill files plus a review note. Remediation: pick the owner and replace the duplicate with a pointer.

## Identity and location

### `skill-directory-name` — MUST (deterministic)

The directory that holds a skill MUST be named with the skill identifier: lowercase letters and digits separated by a single hyphen. The identifier MUST NOT be reused for a different skill after retirement.

Verify: automated. Evidence: the directory path. Remediation: rename the directory and update references.

### `skill-file-present` — MUST (deterministic)

The skill directory MUST contain the skill definition file named by `parameters.skillFileName` at its top level. A skill whose definition lives elsewhere is not discoverable by an agent that knows only the standard.

Verify: automated. Evidence: the file path. Remediation: add the file at the top level of the skill directory.

### `skill-identity-fields` — MUST (deterministic)

The skill definition file MUST begin with a metadata block that declares a non-empty `name` and a non-empty `description`.

Verify: automated. Evidence: the file and the parsed fields. Remediation: add the metadata block.

### `skill-name-matches-directory` — MUST (deterministic)

The declared `name` MUST equal the name of the directory that holds the skill. When the metadata block is missing, this requirement is `not-applicable` and the finding belongs to `skill-identity-fields`.

Verify: automated. Evidence: both values. Remediation: make them identical, preferring the text change over renaming a referenced directory.

### `skill-description-bounds` — MUST (deterministic)

The `description` MUST state what the skill does and when to use it, and MUST stay within `parameters.minDescriptionChars` and `parameters.maxDescriptionChars`. A description that only names a topic ("Session notes") does not state when to use the skill.

Verify: automated for length; the presence of a trigger statement is judged by the auditor as part of `skill-purpose-unambiguous`. Evidence: the field text. Remediation: rewrite within the limits.

## Procedure

### `skill-procedure-structure` — MUST (deterministic)

The body of the skill file MUST be an ordered procedure: at least one heading and at least `parameters.minProcedureBodyLines` non-empty content lines after the metadata block. Prose without decision points is not a procedure.

Verify: automated. Evidence: the file. Remediation: restructure into headed sections in execution order.

### `skill-result-declared` — MUST (deterministic)

The skill MUST declare the result it produces — the artefact, answer, or change it delivers and where it goes — in a section whose heading matches `parameters.resultHeadingTerms`.

Verify: automated. Evidence: the heading and the section. Remediation: add the result section.

### `skill-instructions-sufficient` — MUST (semantic)

An agent that has read only the skill file and the resources it names MUST be able to carry out the procedure: required inputs, decision rules, and verification of the outcome are stated, and the behaviour when a step cannot be performed is stated. Silence is not sufficiency.

Verify: an auditor with no other context replays the procedure against a concrete case and records every point where it had to invent a rule. Evidence: the skill file plus the review note. Remediation: add the missing input, rule, or fallback.

## Resources

### `skill-references-resolve` — MUST (deterministic, conditional)

When the procedure points at local files or directories by relative path — in a markdown link or in an HTML `href` attribute — each referenced path MUST resolve inside the skill directory or the project. This requirement is `not-applicable` when the skill references no local paths.

Verify: automated. Evidence: each reference and the resolved path. Remediation: add the resource, fix the path, or drop the reference.

### `skill-no-host-paths` — MUST (deterministic)

The skill MUST NOT contain an absolute host filesystem path or a user-specific home path. A hard-coded location makes the skill unusable outside the machine it was written on.

Verify: automated. Evidence: the matching line. Remediation: use a project-relative path or a documented placeholder.

## Context load

### `skill-context-budget` — MUST (deterministic)

The skill definition file MUST NOT exceed `parameters.maxSkillFileBytes`. The whole file is loaded into the agent's context when the skill runs.

Verify: automated. Evidence: the measured size. Remediation: move reference material into a resource file and point at it.

### `skill-context-cost-justified` — SHOULD (semantic)

Every section of the skill SHOULD earn the context it consumes: repeated explanation, background that no decision depends on, and instructions the agent already has by default SHOULD be removed or moved to a resource.

Verify: an auditor marks sections whose removal would not change the agent's behaviour. Evidence: the file plus a review note. Remediation: delete or relocate the marked material.

## Quality

### `skill-pitfalls-recorded` — SHOULD (semantic)

A skill SHOULD record its known failure modes: the symptom, the cause where known, and the preventive step placed where the decision is made. A skill that has been used and has failed SHOULD carry the lesson; a first draft with no observations MAY have none.

Verify: an auditor checks whether recorded pitfalls match the failure modes visible in the procedure or in reported use. Evidence: the file plus a review note. Remediation: record the symptom and the preventive step at the decision point.

## What this standard does not require

- It does not require a particular runtime, frontmatter dialect beyond `name` and `description`, or a package manager.
- It does not require English for the skill's own content: the project's working language governs the skill text. The materials of this standard are English.
- It does not require a skill to be reusable in other projects; reusability is a property of purpose and boundaries, not a separate obligation.
- It does not require tests, version files, or a changelog per skill.
- It does not rank skills and does not express compliance as a percentage.
