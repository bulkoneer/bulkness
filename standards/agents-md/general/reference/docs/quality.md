# Quality gate

`npm run quality` runs, in order: static analysis of source, unit tests, and the repository structure check.

What it does not cover: deployment configuration, external service behaviour, and performance. Reporting "quality passed" means these checks passed, not that the change is correct.

The structure check is read-only. It does not move files and does not rewrite its own baseline. Reducing recorded structural debt is committed explicitly; increasing it needs the person's agreement.
