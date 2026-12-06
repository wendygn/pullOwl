# pullOwl

An agent that reviews a GitHub pull request and reports what is dangerous, what needs a fix, and
what is optional. This glossary fixes the words used for the report, the review run, and the way
the reviewer is measured.

## Language

### The report

**Review**:
The report PullOwl produces for one **pull request**: a **verdict**, a **summary**, **findings**,
and **skipped files**. Not the code inspection itself, and not a GitHub review.
_Avoid_: report, output, analysis

**Verdict**:
The single decision a **review** carries, either `approve` or `needs_changes`.
_Avoid_: status, result, score

**Finding**:
One claim in a **review** about one place in the code: a **severity**, a **category**, a file, an
optional line, a title, and a body that names the consequence. A finding is not a suggestion box.
_Avoid_: comment, issue, warning, annotation

**Severity**:
How much a **finding** blocks a merge: `blocker`, `fix`, or `nit`. A `blocker` forces the
**verdict** to be `needs_changes`; a `nit` is optional by definition.
_Avoid_: priority, level, importance

**Category**:
Which kind of problem a **finding** describes: `correctness`, `security`, `performance`,
`maintainability`, or `rules`.
_Avoid_: type, dimension, tag

**Skipped file**:
A changed file that was not reviewed, named together with the reason. A **review** that stays
silent about a file it never opened is broken.
_Avoid_: ignored file, excluded file, omitted file

### The run

**Pull request ref**:
The owner, repository, and number that identify the change under review.
_Avoid_: PR, target, source

**Review budget**:
The limit on how much of a diff one **review** takes: at most 40 changed files and 1500 diff
lines. Everything past the budget becomes a **skipped file**, never a silent drop.
_Avoid_: limit, cap, threshold

**Coverage**:
How many of the changed files the reviewer actually opened, cited, or declared skipped. A measured
signal, not a requirement: a **finding** on a file or an honest **skipped file** already proves the
file was looked at.
_Avoid_: thoroughness, completeness

### The measurement

**Fixture**:
A throwaway repository built from a `base/` directory and a `change.patch`, whose diff comes from
`git diff` so the diff and the checkout cannot drift apart.
_Avoid_: case repo, test repo, snapshot

**Planted defect**:
A defect a **fixture** deliberately contains. Its file, severity, and category are known in
advance, which is what turns "missed the bug" into a failed case.
_Avoid_: seeded bug, injected bug, mutation

**Expectation**:
The answer a case holds the reviewer to: an expected **verdict** and the **planted defects** that
must appear as findings.
_Avoid_: golden answer, ground truth, label

**Trial**:
One run of the reviewer against one case. The model is not deterministic, so a case runs several
trials and passes by pass rate, not by one lucky run.
_Avoid_: attempt, repetition, sample

**Gate**:
The rule that turns trial results into a pass or fail for a suite. The floor gate demands every
trial; the hygiene gate tolerates one failure in three.
_Avoid_: threshold, check, quality bar

**Baseline**:
The stored result of a previous suite run, compared against the current run to catch a regression
in a reviewer that used to handle the same case.
_Avoid_: reference, golden snapshot
