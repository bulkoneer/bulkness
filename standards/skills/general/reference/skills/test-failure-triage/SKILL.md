---
name: test-failure-triage
description: Triage a failing test run into a cause class before changing code. Use when a test suite fails and the failure reason is not already known from the error message.
---

# Test failure triage

**Input:** the failing command, its output, and the revision that produced it. **Scope:** classification only. Choosing the fix, writing the fix, and changing dependencies belong to the developer.

Run this when a suite fails and the message does not already identify the cause. Do not run it when the failure is a known, recorded expectation.

## Procedure

1. **Freeze the observation.** Record the command, the revision, and the first failing assertion. Do not change anything while reading the output.
2. **Reproduce once.** Re-run the same command on the same revision. A failure that does not reproduce is a separate class, not a pass.
3. **Classify.** Assign exactly one class from [references/failure-classes.md](references/failure-classes.md). If two classes seem to fit, choose the one whose evidence you can point at and record the other as a candidate.
4. **State the evidence.** Name the output line, the file, or the measurement that supports the class. A class with no named evidence stays a hypothesis.
5. **Stop at the classification.** Report the class, the evidence, and the next suggested owner. Do not edit source, tests, or dependencies in this procedure.

## Result

One classification per failing run: the class, the named evidence, the revision and command it was observed on, and the suggested next owner. Delivered as the answer to the request; written into the project only when the person asked for a record.

## Known failure modes

- **Fixing while classifying.** The symptom disappears and the cause stays unknown. The procedure stops at Step 5 for this reason.
- **Treating a flake as a defect.** A single non-reproducing run is not evidence of a code cause; Step 2 keeps it a separate class.
- **Class chosen from memory.** If you cannot name the output line that supports the class, the classification is a hypothesis, not a finding.

## Not this skill

Choosing and applying the fix, dependency changes, and test design are outside this procedure.
