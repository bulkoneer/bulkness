# Failure classes

Use one class per run. The class is chosen by the evidence you can name, not by the shape of the error message.

| Class | Distinguishing observation | Typical next owner |
| --- | --- | --- |
| Deterministic code defect | The same assertion fails on every run of the same revision, and the produced value differs from the expected one | Developer owning the failing module |
| Environment drift | The run differs from a previously passing run only in environment, toolchain, or external service state | Environment or CI owner |
| Test defect | The assertion contradicts the current agreed behaviour; the produced value is what the product now does | Test owner |
| Non-determinism | The result changes between identical runs on the same revision | Test owner or module owner, depending on the shared state involved |
| Harness defect | The runner, fixture setup, or reporting layer fails before the assertion is evaluated | Harness owner |
| Insufficient evidence | The output does not identify any of the above and cannot be reproduced | The person who requested the triage |

## Choosing between two plausible classes

Prefer the class whose evidence you can point at in the recorded output. Record the second class as a candidate with the observation that would confirm or rule it out. Do not merge two classes into one "mixed" result: the next owner differs.
