# Fixing AGENTS.md

Remediation is a separate, authorised operation. The goal is the project's own file, compliant, with its specificity intact. There is no target template: do not rewrite a working file into the reference shape unless the person asked for that.

## Order of work

1. Remove credentials and host paths first: they are hard violations and are cheap to fix.
2. Fix structure: one title, consecutive heading levels, resolvable links.
3. Resolve contradictions — a root rule and a nested exception must state which wins.
4. Correct stale instructions against the project's real mechanisms, checking each mechanism before changing the sentence about it.
5. Only then reduce size. Cutting content before fixing correctness hides the error, not the content.

## Per-requirement guidance

| Requirement | Usual cause | What actually fixes it |
|---|---|---|
| `agents-md-no-secrets` | A working token was pasted in for convenience | Delete the value, name the mechanism that supplies it, and check whether the value reached version history |
| `agents-md-no-host-paths` | Written on one machine | Project-relative paths |
| `agents-md-heading-structure` | Sections were pasted from other documents | One title, consecutive levels |
| `agents-md-relative-links-resolve` | A document was renamed or moved | Fix the path, add the document, or drop the link |
| `agents-md-purpose-stated` | The file grew from a note without a header | Add two sentences: what this file governs and for whom |
| `agents-md-nested-scope-declared` | Nested file copied from the root | State the governed area and list only what the nested file adds |
| `agents-md-instructions-actionable` | Architecture prose in an instruction file | Rewrite as actions with conditions, or move prose to a linked document |
| `agents-md-no-conflicting-rules` | Two sessions added opposite rules | Keep one rule or state the selecting condition; do not add a third rule |
| `agents-md-currentness` | A step was automated and the sentence stayed | Verify the mechanism, then update or delete the instruction |
| `agents-md-project-specificity-preserved` | Generic advice replaced a working local rule | Restore the local rule and record why it differs from the default |
| `agents-md-no-live-task-state` | Statuses were pasted into the file | Move state to the tracker, leave a pointer |
| `agents-md-no-duplicated-blocks` | The same rule was added twice | Keep one copy, point at it |
| `agents-md-context-cost-justified` | Accumulated explanation | Delete what no decision depends on |
| `agents-md-progressive-disclosure` | Reference tables loaded every session | Move to a linked document, keep a one-line pointer with when to read it |
| `agents-md-context-budget` | Everything above | Apply the four rows above; do not reach the budget by shortening wording alone |

## What not to do

- Do not shorten by removing conditions attached to rules; a rule without its condition is a different rule.
- Do not "fix" duplication by merging two rules that merely look similar but govern different areas.
- Do not add a section listing every command; the agent can read the project's own task runner.
- Do not delete a project-specific rule because a generic formulation is more common.

## After remediation

```bash
npx bulkness standards check agents-md/general --target <path-to-AGENTS.md-or-project-root> --format json
```

Repeat the judgement step of [`audit.md`](audit.md) for the requirements you touched, and report before and after outcomes together with what remains unresolved.
