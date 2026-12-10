# Contributing

Bulkness 0.1.0 is a preview release. The standards it ships are being revised against real
projects, so the most useful contribution is a finding: a requirement that could not be
audited, a check that reported the wrong thing, an example that did not behave as documented.

## Before proposing a change to a standard

1. Run the checks against the standard you are changing:
   `npm run quality` in this package.
2. Show the effect on at least one real artifact. A requirement nobody can audit is not a
   requirement.
3. Keep the split between deterministic and semantic requirements honest. Do not turn a
   judgement call into a keyword test, and do not turn a decidable property into prose.
4. Do not widen a general standard to fix a special case. Add a profile.

## What this package does not take

- Dependencies that contact a network at audit time.
- Requirements that only the reference implementation can satisfy.
- Scores, ratings and compliance percentages without a stated method.
- Generated documentation edited by hand: normative text lives in `standards/`.

## How contributions are handled

Issues and pull requests are read here. Changes are developed upstream and published from
there, so a merged change may arrive as its own commit with the contributor credited rather
than as a merge of your branch. State clearly in the description what you intended, and the
maintainer will preserve that intent or explain why it did not survive.
