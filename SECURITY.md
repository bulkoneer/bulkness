# Security

## What the tool does with your files

Bulkness reads the audited target and writes nothing to it. It does not execute code from the
target, does not run the target's package scripts, and does not follow a link out of the
project. It does not contact a network: no telemetry, no update check, no model call. The only
runtime dependency is a JSON Schema validator.

## Secrets

Audit output is meant to be pasted into a report, so it is designed not to carry secrets:

- secret detection reports the line and the kind of value, never the value;
- evidence locators are relative to the project root, not absolute host paths;
- the tool prints no environment variables and no configuration outside the package.

A finding can still quote a short fragment of the audited file when the violation is structural
(a directory name, a declared skill name). Treat that the same way you treat the file itself.

## What is not in scope

Bulkness does not audit your secrets. It reports credential-shaped values found in the
instruction file it audits; it does not scan a repository for leaked keys, and it does not
verify that a secret you reference is valid.

## Reporting a vulnerability

Open a GitHub issue for an ordinary defect. For a vulnerability, describe it without publishing
the exploit path, and the maintainer will coordinate the fix and the release. Supported
versions while the package is `0.x`: the latest published version only. A fix in `0.x` may
change requirement ids, since no compatibility promise exists yet.
