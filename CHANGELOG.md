# Changelog

The format follows Keep a Changelog. Versions are package-wide: every artifact in this package
ships at one version.

## 0.1.0

First release. Preview maturity.

### Added

- Three standards, each with a machine-readable manifest, normative text, audit guide,
  remediation guide, reference implementation and examples:
  - `skills/general` — 17 requirements for an agent skill that another project can find and
    carry out.
  - `skills/session-retro` — 13 profile requirements for a skill that closes a working
    session; applies by name or stated purpose, not by directory name.
  - `agents-md/general` — 16 requirements for `AGENTS.md` as a durable instruction surface.
- `bulkness` CLI: `--version`, `agent-guide`, `standards list`, `standards inspect`,
  `standards audit-guide`, `standards remediation-guide`, `standards check`,
  `standards validate`, `help`.
- Standard discovery by target: a skill directory, an `AGENTS.md` file or a project root
  selects the standards whose applicability rules match it.
- Deterministic checks with per-requirement outcomes (`compliant`, `non-compliant`,
  `not-applicable`, `indeterminate`), evidence with project-relative locators, and a target
  fingerprint.
- JSON schemas for standard manifests and check results; every shipped manifest and every
  emitted result is validated against its schema.
- Read-only audit: no command writes to the audited target. Remediation is a separate,
  human-authorised operation described in each standard's remediation guide.

### Not in this release

No task management, workspace management, runtime integration, skill synchronisation, lint
engine, extension platform, documentation site, or automatic publication. The tool does not
contact a language model; requirements needing judgement are returned as `indeterminate` for
an agent to resolve.
