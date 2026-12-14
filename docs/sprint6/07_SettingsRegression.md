## Sprint 6 - Settings Regression

**Owner:** Julian (JuJulaw)
**Story Points:** 3
**Estimated Hours:** 3

## Objective

Restore the previously implemented Restart Path and End
Adventure buttons that became unavailable following
recent adventure pathing changes.

## Required Tasks

- [ ] Identify the regression affecting adventure settings.
- [ ] Restore the Restart Path button.
- [ ] Restore the End Adventure button.
- [ ] Verify active adventure state detection.
- [ ] Verify settings navigation and pause behavior.
- [ ] Add regression tests.

## Acceptance Criteria

- [ ] Both buttons appear during active adventures.
- [ ] Neither button appears outside an active adventure.
- [ ] Restart Path correctly resets the current path.
- [ ] End Adventure correctly terminates the active run.
- [ ] Existing confirmation dialogs function correctly.
- [ ] Permanent achievements and card unlocks are preserved.
- [ ] Saved decks and profile progression are preserved.
- [ ] Audio settings continue to function correctly.
- [ ] Settings do not open unexpectedly during navigation.
- [ ] Changes are tested, committed, and pushed.

## Related Issues

- #42 - Adventure pathing and territory progression
- #43 - Adventure completion and abandonment
- #45 - Settings and in-adventure controls

## Definition of Done

All acceptance criteria are satisfied, regression tests
pass, and the restored functionality is verified in the
integrated game.
