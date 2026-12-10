# CLI

Every command writes a single JSON envelope with `--json` (or `--format json`) and human
readable text otherwise. Exit codes:

| Code | Meaning |
| --- | --- |
| `0` | the command succeeded and no applicable requirement failed |
| `1` | at least one applicable requirement is violated, or a manifest is invalid |
| `2` | usage error: unknown command, unknown standard id, inapplicable standard, missing target |
| `4` | internal error, reported as an envelope with `ok: false` |

The envelope is stable:

```json
{ "ok": true, "command": "standards check", "data": { "...": "..." } }
```

## Commands

```bash
bulkness --version
bulkness help
bulkness agent-guide
bulkness standards list
bulkness standards inspect <standard-id>
bulkness standards audit-guide <standard-id>
bulkness standards remediation-guide <standard-id>
bulkness standards check [--standard <id>] [--target PATH] [--format json|text]
bulkness standards validate [--target PATH]
```

- `--target` defaults to the current directory.
- `standards check` selects every standard whose applicability rule matches the target. Use
  `--standard` to force one standard; the command refuses when that standard does not apply.
- `--stamp` adds an ISO timestamp to each result. Without it the output is byte-for-byte
  reproducible for unchanged input, which is what a re-audit needs.
- `standards validate` checks standard manifests, including manifests a project writes for
  itself.

## Reading a result

```json
{
  "schemaVersion": "1",
  "product": { "name": "bulkness", "version": "0.1.0" },
  "standard": { "id": "skills/session-retro", "version": "0.1.0", "level": "profile", "extends": "skills/general" },
  "target": { "path": "skills/session-retro", "kind": "skill-directory", "fingerprint": "sha256:..." },
  "summary": { "compliant": 9, "nonCompliant": 0, "notApplicable": 1, "indeterminate": 12 },
  "requirements": [
    {
      "id": "retro-structure-checkpoint",
      "level": "MUST",
      "class": "hybrid",
      "applicability": "conditional",
      "outcome": "not-applicable",
      "applicabilityBasis": "the project root provides no repository structure check by the declared rule",
      "performedBy": "code",
      "evidence": []
    }
  ]
}
```

`performedBy` tells you who produced the outcome. When it is `agent`, the record carries a
`guide` path: read that guide, decide, and record your own evidence. The tool's summary counts
are not a compliance score; they are counts of records.

## Read-only guarantee

No command writes to the audited target. `check` reads files and hashes them; it does not run
the target's own commands. Running a project's check command is the auditor's choice, and the
agent guide limits it to read-only commands.
