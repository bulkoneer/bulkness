# Documentation

Read [../README.md](../README.md) first: it says what Bulkness is and is not.

| Document | Read it when |
| --- | --- |
| [agent-guide.md](agent-guide.md) | you are an agent asked to audit a project, or you write the instructions that tell an agent to audit |
| [standards.md](standards.md) | you want to understand a standard, a profile, maturity, or a reference implementation |
| [cli.md](cli.md) | you need exact commands, output shape and exit codes |
| [checks.md](checks.md) | you need to know what a check can and cannot decide, and what evidence means |

The normative text of every standard lives in the package under `standards/`, not on a site.
`bulkness standards inspect <id>` prints it; `bulkness standards audit-guide <id>` prints the
audit procedure for the same version. These pages explain the model and always defer to the
installed package.
