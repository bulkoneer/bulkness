# Fixing a session-retro skill

Remediation is a separate, authorised operation. Keep what the project's closeout actually needs; the reference implementation is one compliant shape, not the target document.

## Order of work

1. Fix the general standard first if it also fails: identity, procedure structure, and result declaration are prerequisites, not cosmetics.
2. Fix `MUST` requirements of this profile before `SHOULD` ones.
3. Change the step where the missing behaviour belongs. Adding a final paragraph that says "be careful about evidence" does not create an evidence rule.
4. Do not invent the project's rules. If the closeout must reference a carrier you cannot identify, record the gap instead of naming a plausible one.
5. Re-run both checks and report before and after.

## Per-requirement guidance

| Requirement | Usual cause | What actually fixes it |
|---|---|---|
| `retro-outcome-reconstruction` | The procedure starts from "summarise the conversation" | Insert an opening step that reads the requested work, the current files, and the version-control state |
| `retro-distinguish-outcome-classes` | Summary merges done and accepted | Name the three classes and give unfinished work an explicit destination |
| `retro-no-invented-context` | Missing decisions restated as assumptions | State that unrecoverable decisions are reported as open questions |
| `retro-applied-skills-inventory` | Review written as a wish ("improve skills") | Add a step listing procedures actually run, with observed friction, and define "applied" |
| `retro-causal-attribution` | Every friction becomes an edit | Require the cause to be established, and separate a bad rule from an unexecuted rule |
| `retro-fix-at-decision-point` | Lessons appended as warnings | Move the correction into the earlier check, order, or fallback |
| `retro-claims-tied-to-evidence` | Conclusions written without sources | Require each conclusion to name its artefact and conditions |
| `retro-no-session-log` | Closeout creates a journal file | Point output at the carriers the project already has and forbid a new log |
| `retro-closeout-report` | Report is "done" or free-form | Add a closing section: changes and locations, checks performed, open items with reasons, unavailable actions |
| `retro-read-only-closeout` | Closeout commits by default | State that the retrospective grants no commit, push, tag, release, or publication rights |
| `retro-structure-checkpoint` | Closeout ignores the project's own check | Add a closeout step that runs the check and separates new violations, worsened debt, and reduced debt |
| `retro-unperformed-check-recorded` | Unavailable check silently skipped | Require reporting the unperformed check with its reason |
| `retro-privacy-before-write` | Cleaning deferred to review | Place cleaning before the first write and include temporary and ignored files |

## What not to "fix"

- Do not rename a skill solely to match the profile terms unless its purpose really is session closeout; a misleading name is itself a finding under `skill-description-matches-body`.
- Do not add a metrics table, a score, or a session rating to satisfy `retro-closeout-report`: the report needs contents, not numbers.
- Do not copy the reference implementation over the project's skill unless the person asked for that.

## After remediation

```bash
npx bulkness standards check skills/general --target <path-to-skill-directory> --format json
npx bulkness standards check skills/session-retro --target <path-to-skill-directory> --format json
```

Repeat the judgement step of [`audit.md`](audit.md) for every requirement you touched, and report what remains `indeterminate` and why.
