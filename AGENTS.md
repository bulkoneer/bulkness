# Bulkness package instructions

This package ships Bulkness: versioned standards for agent skills and `AGENTS.md`, plus the CLI
that discovers and checks them. Everything needed to build, test and audit it lives in this
directory.

## Commands

Run them from this directory:

- `npm run quality` — format check, lint, typecheck, manifest validation and tests. This is the
  gate for any change here.
- `npm run build` — compile `src/` to `dist/`. `dist/` is generated; do not edit it.
- `npm run bulkness -- <args>` — run the CLI from source without building.
- `npm test` — run the test suite only.

## Boundaries

- `standards/` is the normative source. `docs/` explains the model and defers to it; do not
  restate a requirement in `docs/` as a second authority.
- A standard directory carries its own `manifest.json`, `standard.md`, `audit.md`,
  `remediation.md`, `reference/` and `examples/`. Validate them with
  `npm run bulkness -- standards validate --target standards`.
- Requirement ids are never reused. Changing what a requirement means means a new id and a note
  in [CHANGELOG.md](CHANGELOG.md).
- The tool does not contact a network or a language model. A test asserts this; do not add a
  runtime dependency that would break it.
- Public text is English. Keep machine output, identifiers and requirement ids stable: agents
  quote them.

## Auditing this package against its own standard

```bash
npm run bulkness -- standards check --target standards/agents-md/general/reference
npm run bulkness -- standards check --target standards/skills/session-retro/reference/skills/session-retro
```

The reference implementations are expected to carry no deterministic violation. If one does,
fix the implementation or the check, not the expectation.

`standards/**/examples/**` deliberately contains non-compliant and ambiguous artifacts, so a
self-audit of this directory reports those fixtures as violations. That is the fixture working,
not a defect: audit a reference or a compliant example directly when you need a clean target.

## Reading order

[README.md](README.md) for the product, [docs/standards.md](docs/standards.md) for how a
standard is packaged, [docs/checks.md](docs/checks.md) for what a check may claim.
