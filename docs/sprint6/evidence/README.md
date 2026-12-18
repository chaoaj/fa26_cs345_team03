# Sprint 6 — Automated Testing Evidence

See [Automated Combat Testing and Balance](../08_AutomatedCombatTestingAndBalance.md)
for methodology, results, balance decisions, and limitations.

## Results

The results directory contains selected machine-readable
benchmark and regression evidence.

The original regression-results.json records three outdated
Adventure assertion failures. The adventure-final-check-results.json
records the subsequent successful 53-test rerun.

Both are retained to preserve the testing history.

## Scripts

The scripts directory contains archived Node.js and Playwright
testing utilities.

These scripts were originally executed from a separate local
QA workspace. Some require additional historical harness
snapshots, raw encounter logs, or previous benchmark outputs.

They are preserved for inspection and reproducibility reference,
but are not guaranteed to run directly from this directory
without restoring their dependencies and input files.

## Raw Data

Full encounter JSONL files and historical simulation snapshots
remain in the original local QA workspace.

Automated evidence does not replace independent human
playtesting or final release sign-off.
