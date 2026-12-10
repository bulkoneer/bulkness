# Agent Instruction File Standard (`agents-md/general`), 0.1.0

Requirements for `AGENTS.md`: the file a coding agent reads before working in a repository, and the file that stays with the project after the session ends.

This standard describes properties, not a template. **It does not prescribe a single structure, section order, or heading set.** A project's instructions follow its own conventions; two compliant files may look quite different. Where a requirement mentions a shape, it is an example of satisfying the requirement, not the requirement itself.

The file is an instruction surface, not documentation, not a task tracker, and not a place to store everything the team knows. Everything in it is loaded into an agent's context, so the cost of every line is paid by every session.

Keywords follow RFC 2119 / RFC 8174. Limits used by automated checks are declared in [`manifest.json`](manifest.json) (`parameters`).

## Identity and scope

### `agents-md-file-present` — MUST (deterministic, conditional)

When the audit target is a project root, that root MUST contain the instruction file named by `parameters.agentsMdFileName`. When the target is a single instruction file, this requirement is `not-applicable`.

Verify: automated. Evidence: the path. Remediation: add the file at the root.

### `agents-md-purpose-stated` — MUST (semantic)

The file MUST state what it governs and for whom it governs it: the repository or area, and the agent or work the instructions apply to. An agent that cannot tell what the file is for cannot tell which parts bind it.

Verify: read the opening of the file and decide whether the governed area and audience are explicit. Evidence: the file plus a review note. Remediation: add a short statement of scope and audience at the start.

### `agents-md-nested-scope-declared` — MUST (hybrid, conditional)

When the project contains nested instruction files, each one MUST state the area it narrows and what it inherits. The automated part finds the nested files and confirms that each contains a statement matching `parameters.scopeStatementTerms`; the auditor decides whether the statement actually delimits the area.

A nested file that repeats the root's rules without saying what it adds creates two owners for one rule. Verify: enumerate nested files, read each scope statement. Evidence: each nested file plus a review note. Remediation: state the governed directory and the added rules.

## Structure

### `agents-md-heading-structure` — MUST (deterministic)

The file MUST have exactly one top-level heading before any other heading, and MUST NOT skip heading levels (a level-3 heading following a level-1 heading). Skipping levels makes the outline lie about what is subordinate to what.

Verify: automated. Evidence: the offending heading. Remediation: use one title and keep levels consecutive.

### `agents-md-relative-links-resolve` — MUST (deterministic, conditional)

When the file contains relative links to project files — markdown links or HTML `href` attributes — each MUST resolve. This requirement is `not-applicable` when the file has no relative links.

Verify: automated. Evidence: the link and the resolved path. Remediation: fix the path, add the document, or drop the link.

## Content

### `agents-md-instructions-actionable` — MUST (semantic)

Each instruction MUST state something an agent can act on: what to do, under what condition, and to what effect. Background that no decision depends on is documentation, and documentation belongs in a file the agent reads when it needs it.

Verify: mark passages whose removal would not change an agent's behaviour. Evidence: the file plus a review note. Remediation: rewrite as an action with its condition, or move to a linked document.

### `agents-md-no-conflicting-rules` — MUST (semantic)

The file MUST NOT tell the agent both to do and not to do the same thing without stating which rule wins. An unresolved conflict is resolved differently in every session.

Verify: look for pairs of instructions that cannot both be followed, including a root rule and a nested exception. Evidence: both passages plus a review note. Remediation: keep one rule or state the selecting condition.

### `agents-md-currentness` — MUST (semantic)

Instructions MUST match the mechanisms that exist today. A step that describes a script, tool, or file that no longer exists — or that has since been automated — is a finding even when the sentence is well written.

Verify: sample named mechanisms and confirm each exists and does what the file says. Evidence: the file plus the mechanism itself. Remediation: update or remove the instruction.

### `agents-md-project-specificity-preserved` — MUST (semantic)

Project-specific rules MUST stay project-specific. Replacing a project's working rule with generic advice that sounds better loses the reason the rule exists.

Verify: compare the file's rules with the project's actual conventions visible in its scripts, configuration, and code. Evidence: the file plus a review note. Remediation: restore the specific rule and state why it differs from the common default.

### `agents-md-no-live-task-state` — SHOULD (semantic)

The file SHOULD NOT hold current tasks, statuses, or plans. Task state changes more often than the file is reviewed, and an agent cannot tell a stale status from a current one.

Verify: check whether the file carries state that a tracker owns. Evidence: the file plus a review note. Remediation: move the state to the tracker and leave a pointer.

## Context load

### `agents-md-context-budget` — MUST (deterministic)

The file MUST NOT exceed `parameters.maxAgentsMdLines` lines or `parameters.maxAgentsMdBytes` bytes. The declared limits are a budget for the always-loaded instruction surface, not a target to fill.

Verify: automated. Evidence: the measured size. Remediation: move detail to linked documents.

### `agents-md-no-duplicated-blocks` — SHOULD (deterministic)

The file SHOULD NOT repeat an identical block of `parameters.duplicateBlockLines` or more consecutive non-empty lines. Repetition doubles the context cost and creates two places to update.

Verify: automated. Evidence: the repeated block. Remediation: keep one copy and point at it.

### `agents-md-context-cost-justified` — SHOULD (semantic)

Every section SHOULD earn the context it consumes. Material that repeats the agent's defaults, restates another document, or explains history no decision depends on SHOULD be removed or moved.

Verify: mark sections whose removal changes nothing. Evidence: the file plus a review note. Remediation: delete or relocate.

### `agents-md-progressive-disclosure` — SHOULD (hybrid, conditional)

When the file carries long reference detail that only some tasks need, that detail SHOULD live in a linked document with a one-line pointer saying when to read it. The automated part flags long sections; the auditor decides whether the material is genuinely on-demand.

Verify: identify sections that are reference rather than instruction. Evidence: the file plus a review note. Remediation: move the detail out and keep the pointer.

## Hygiene

### `agents-md-no-secrets` — MUST (deterministic)

The file MUST NOT contain credentials: API tokens, private keys, passwords, or bearer strings. An instruction file is read by every tool that reads the repository.

Verify: automated. Evidence: the matching line, reported as a location rather than as the secret itself. Remediation: remove the value and name the mechanism that supplies it.

### `agents-md-no-host-paths` — MUST (deterministic)

The file MUST NOT contain absolute host paths or user-specific home paths. They break on the next machine and identify the author personally.

Verify: automated. Evidence: the matching line. Remediation: use project-relative paths.

## What this standard does not require

- It does not require a fixed section order, a fixed heading set, or a fixed length target.
- It does not require English: the project's working language governs its own instructions. The materials of this standard are English.
- It does not require a nested instruction file in every directory.
- It does not require the file to list every command of the project, to duplicate the README, or to describe the architecture.
- It does not require a pointer to any particular tool, tracker, or agent runtime.
- It does not rank files and does not express compliance as a percentage.
