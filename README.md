# Bulkness

Versioned standards for agent instructions and agent skills, with the tooling an agent needs
to audit a project against them.

Bulkness is a toolkit, not a runtime. It does not observe your agent, does not inject context,
and does not contact a language model. It states requirements in writing, ships them in a
versioned package, and gives an agent commands to discover them, check a target, and report
what it found.

## Install

```bash
npm install --save-dev bulkness
```

Bulkness is a development-time tool. It is not required at run time and needs no global
install.

## Try it

```bash
npx bulkness standards list
npx bulkness standards check --target . --format json
npx bulkness standards check --target .skills/my-skill --format json
```

## Use it with an agent

Add the bootstrap fragment to your `AGENTS.md`:

```markdown
## Standards

This project uses Bulkness for agent-instruction and skill standards. An agent working here:

- `npx bulkness agent-guide` — the audit procedure to follow;
- `npx bulkness standards list` — what the installed version defines;
- `npx bulkness standards check --target PATH --format json` — what the tool can decide.

The installed Bulkness version is the normative source. The audit is read-only: do not modify
the project while auditing it. Fix findings only after a human agrees.
```

Then ask your agent, in plain language: *"Check whether our session-retro skill follows the
Bulkness standard."*

## What ships in 0.1.0

| Standard | Level | Maturity | Requirements |
| --- | --- | --- | --- |
| `skills/general` | general | preview | 17 |
| `skills/session-retro` | profile of `skills/general` | preview | 13 |
| `agents-md/general` | general | preview | 16 |

Each standard ships as a directory with a machine-readable manifest, the normative text, an
audit guide, a remediation guide, a reference implementation, and compliant, non-compliant and
ambiguous examples.

## How a check answers

Every requirement gets one of four outcomes: `compliant`, `non-compliant`, `not-applicable`,
`indeterminate`. Requirements the tool can decide deterministically are decided by code.
Requirements that need judgement are returned as `indeterminate` with `performedBy: "agent"`
and a pointer to the audit guide — the tool never guesses, and it never calls a model on your
behalf. Absence of evidence is `indeterminate`, not `compliant`.

The audit does not modify your project. Remediation is a separate, authorised operation.

## Documentation

- [Agent guide](docs/agent-guide.md) — what an agent must do when a project declares Bulkness.
- [Standards](docs/standards.md) — how a standard is packaged, levelled and versioned.
- [CLI](docs/cli.md) — every command, its output and its exit codes.
- [Checks and results](docs/checks.md) — check classes, evidence, and the result schema.

## Maturity

Standards are marked `preview` until a publisher ships against them without changes. Maturity
is a declared state, not a score. See [docs/standards.md](docs/standards.md).

## License

MIT — see [LICENSE](LICENSE).
