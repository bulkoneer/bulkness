# Fixing a skill that does not comply with `skills/general`

Remediation is a separate operation from the audit and requires the person's approval. The goal is a skill that satisfies the requirements while keeping what is useful about this project's version of it.

## Rules of the operation

1. Fix the requirement, not the appearance. A change that makes a check pass without changing what the skill tells an agent to do is not a fix.
2. Keep the project's specificity. The reference implementation is one compliant shape, not the target document. Do not replace the project's skill with the reference unless the person asked for exactly that.
3. Do not invent procedure. If you do not know the project's rule for a decision point, record the gap and ask, rather than writing a plausible rule.
4. Preserve unrelated content and unrelated files. Remediation of one skill does not reorganise its neighbours.
5. Re-run the check after the change and report both the before and after outcome for every requirement you touched.

## Per-requirement guidance

| Requirement | Usual cause | What actually fixes it |
|---|---|---|
| `skill-directory-name`, `skill-name-matches-directory` | Skill was copied or renamed halfway | Rename once, then update every reference; verify the references resolve |
| `skill-identity-fields`, `skill-description-bounds` | Description written for the author, not for an agent | Rewrite the description as a trigger: what the skill does, and when to run it |
| `skill-file-present` | Definition placed in a parent directory | Move it to the top level of the skill directory |
| `skill-procedure-structure` | Narrative notes instead of steps | Split into headed sections in execution order; put decision points where they are decided |
| `skill-result-declared` | Result was implicit to the author | Add a result section naming the artefact and its destination |
| `skill-references-resolve` | Resource renamed or never added | Add the resource, correct the path, or delete the reference |
| `skill-no-host-paths` | Written on one machine and moved | Use project-relative paths or a documented placeholder |
| `skill-context-budget` | Reference material inlined | Move background and tables to a resource file, keep the decision-relevant text |
| `skill-purpose-unambiguous`, `skill-boundaries-stated` | Two skills cover one situation | State the trigger and the excluded responsibility; if the overlap is real, merge or split the skills |
| `skill-description-matches-body` | Description grew while the procedure did not | Align the two texts; drop promises the procedure does not keep |
| `skill-instructions-sufficient` | Implicit knowledge of the author | Add the missing input, decision rule, verification step, and the fallback when a step is impossible |
| `skill-pitfalls-recorded` | Lesson stayed in the conversation | Record symptom, cause where known, and the preventive step at the decision point |
| `skill-context-cost-justified` | Accumulated explanation | Delete what no decision depends on; move the rest to a resource |
| `skill-sibling-duplication-checked` | Two owners for one responsibility | Choose the owner, replace the duplicate text with a pointer |

## After remediation

Run the formal check again on the same target:

```bash
npx bulkness standards check skills/general --target <path-to-skill-directory> --format json
```

Then repeat Step 2 of [`audit.md`](audit.md) for the requirements you changed. Report the new result, what you changed and why, and what remains unresolved. If a requirement was resolved by deleting content, say what was deleted and why it was not needed.
