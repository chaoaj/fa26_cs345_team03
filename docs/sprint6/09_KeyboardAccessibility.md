# Keyboard Accessibility Implementation

**Project:** Whimsy & Woe
**Sprint:** 6
**Author:** Mike Karapcik
**Date:** December 17, 2026
**Status:** Implemented and regression tested

## 1. Objective

Provide keyboard navigation throughout the major gameplay
screens without removing existing mouse functionality or
bypassing gameplay restrictions.

The implementation is intended to improve accessibility
for players who prefer or depend on keyboard input.

## 2. Player Controls

| Input | Function |
|---|---|
| Tab | Move to the next control |
| Shift + Tab | Move to the previous control |
| Arrow keys | Navigate spatially between controls |
| W, A, S, D | Alternative directional navigation |
| Enter | Activate the focused control |
| Space | Activate or select the focused control |
| 1 through 7 | Focus the corresponding available control |
| Escape | Back, cancel, or close supported screens |
| Left/Right or A/D on sliders | Adjust slider values |
| Hold Enter or Space | Confirm deck deletion after 1.6 seconds |

Number shortcuts select a control rather than immediately
executing its associated action.

Keyboard text entry retains priority during profile
creation and deck naming or renaming.

## 3. Supported Screens

- Profile selection and creation
- Main menu
- Class selection and class stories
- Achievements and category pagination
- Deck builder
- Adventure territory selection
- Adventure path navigation
- Adventure event offers and results
- Combat tutorial
- Combat hand and arena
- Combat discard phase
- Combat result controls
- Main menu, adventure, and combat settings

Not every implemented control has an individual automated
functional test.

## 4. Implementation Architecture

### Shared navigation

`dev/keyboardNavigation.js` provides:

- Accessible DOM controls aligned with the p5.js canvas.
- Directional navigation based on control positions.
- Native Tab and reverse Tab navigation.
- Accessible control labels.
- Gold keyboard focus indicators.
- Screen-specific focus restoration.
- Mouse and keyboard interaction tracking.
- Protection for text input.
- Sustained keyboard hold tracking.

### Screen adapters

- `dev/menuKeyboardControls.js`
- `dev/adventureKeyboardControls.js`
- `dev/combat/combatKeyboardControls.js`
- `dev/deckBuilder/deckKeyboardControls.js`

Achievement and settings controls are integrated into
their existing screen modules.

The adapters register controls using the existing screen
geometry and gameplay functions.

## 5. Gameplay Integrity

Keyboard input must not provide gameplay advantages or
bypass existing restrictions.

The implementation preserves:

- Card unlock requirements.
- Deck composition and card copy restrictions.
- Energy requirements for combat abilities.
- Combat phase restrictions.
- Existing discard behavior.
- Adventure territory unlock restrictions.
- Profile and deck persistence.
- Combat state during settings.
- Existing deck deletion confirmation duration.

Accelerated combat simulations exclude keyboard controls.

## 6. Focus Management

Keyboard focus is remembered independently for each
supported screen.

Returning to a previously visited screen restores the
previous control where possible.

When a control is removed, focus moves to an available
control rather than requiring mouse interaction.

Supported confirmation dialogs prefer Cancel when opened.

Mouse interaction disables automatic keyboard focus
restoration until keyboard interaction resumes.

## 7. Destructive Action Protection

Deck deletion retains its original 1.6-second hold
requirement.

A brief key press cannot delete a deck.

The hold is interrupted when:

- The activation key is released.
- Focus moves away from the deletion control.
- The browser loses focus.
- The document visibility changes.
- Navigation controls are cleared.

The existing red progress animation and deletion timer
remain authoritative.

Automated tests verified short presses, early release,
focus movement, successful sustained deletion, and
replacement starter deck creation.

Browser focus loss and visibility changes are implemented
but were not individually exercised by the final tests.

## 8. Final Keyboard Regression

| Area | Checks | Result |
|---|---:|---|
| Menus and profiles | 15 | PASS |
| Settings | 17 | PASS |
| Adventure | 10 | PASS |
| Combat | 18 | PASS |
| Achievements | 3 | PASS |
| Deck builder | 10 | PASS |
| Continuous navigation | 14 | PASS |
| Additional deletion safeguards | 6 | PASS |
| Total | 93 | PASS |

Six keyboard regression scripts passed.

The continuous navigation and deletion suite completed
20 checks without mouse interactions or programmatic
focus calls.

No uncaught JavaScript errors were reported.

## 9. Final Gameplay Regression

| Suite | Checks | Result |
|---|---:|---|
| Achievements | 72 | PASS |
| Adventure | 53 | PASS |
| Boss AI | 44 | PASS |
| Card Damage | Functional smoke check | PASS |
| Combat Interface | 18 | PASS |
| Combat Lifecycle | 31 | PASS |
| Settings Regression | 13 | PASS |
| Class Integration | 28 | PASS |
| Counted total | 259 | PASS |

All eight gameplay regression suites passed.

Combined results:

- 14 of 14 regression suites passed.
- 352 counted checks passed.
- Additional Card Damage smoke check passed.
- Zero failed or blocked gameplay suites.
- Zero uncaught JavaScript errors.

The gameplay runner recorded 89 console errors and
388 failed requests. These did not produce test failures.
Their individual causes have not been fully audited in
this accessibility regression.

## 10. Reproduction

Start a local HTTP server from the repository root:

    python3 -m http.server 8765 --bind 127.0.0.1

Install Playwright and its Chromium browser in a separate
QA workspace.

Copy the scripts from:

    docs/sprint6/evidence/keyboard/scripts/

Run the six keyboard regression scripts using Node.js:

    node keyboard-navigation-check.cjs
    node keyboard-settings-check.cjs
    node keyboard-adventure-check.cjs
    node keyboard-combat-check.cjs
    node keyboard-deck-achievement-check.cjs
    node keyboard-deletion-final-check.cjs

The deletion suite includes continuous navigation.
The separate continuous navigation script is retained
for independent reproduction.

Run the gameplay regression:

    node regression-runner.cjs

The scripts expect the game to be served at port 8765.
The gameplay runner may require the established QA
workspace configuration.

## 11. Evidence

Testing scripts and regression outputs are preserved in:

    docs/sprint6/evidence/keyboard/

## 12. Known Limitations

- Full WCAG compliance has not been established.
- Dedicated screen-reader testing remains outstanding.
- Visual focus indicators require manual inspection.
- Profile deletion is not fully keyboard accessible.
- Some deck management actions require further testing.
- Continuous keyboard-only combat has not been tested
  through an entire adventure.
- Forced discard and uncommon combat transitions require
  additional keyboard-specific validation.
- Full mouse compatibility has not been independently
  audited across every screen.
- Automated check counts do not represent code coverage.
- Integration with newer changes on main requires
  additional regression testing.

## 13. Conclusion

Keyboard navigation has been implemented across the major
gameplay screens while retaining existing gameplay rules.

The final keyboard and gameplay regression runs passed
all 14 suites, including 352 counted checks and the
additional Card Damage smoke check.

The implementation is suitable for team integration
review, with the documented accessibility limitations
remaining as future improvements.
