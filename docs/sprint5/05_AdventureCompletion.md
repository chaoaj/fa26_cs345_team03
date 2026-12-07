# Implement Adventure Completion, Defeat, Abandonment, and Result Screens

**Sprint:** 5 | **Owner:** Sammy (Sammy527) | **Story points:** 7 | **Estimate:** 13 hours

## Objective
Complete the lifecycle of an adventure in Whimsy & Woe. Every territory is an independent run. A player who defeats its boss completes that run; a player who reaches zero Sanity loses the entire run and must start a fresh adventure from the main menu. Permanent profile progression survives every outcome. Temporary combat and adventure state does not survive termination.

Coordinate with Rene (#39 combat lifecycle, #40 interface), Julian (#41 enemy AI, #42 pathing), and Mike (achievement persistence and Settings). Do not create independent combat, reward, or path engines. This issue owns outcome handling, result presentation, abandonment confirmation, cleanup and navigation.

## Existing source and required changes
Baseline inspected: Sprint 4 commit `9fce30c`.

- `dev/combat/sketch.js`: `endTurn()` currently checks Sanity after round processing, advances sequential path enemies, and sets `gameOverMessage`. Its defeat message explicitly says returning to checkpoint. `returnToPathAfterCombat()` constructs a URL with `pathResult`, `pathNode`, and profile ID. `drawPathReturnButton()` and `mousePressed()` allow return to path after either outcome; the general restart button calls `startBattle()`. Replace checkpoint and in-place restart behavior for adventure encounters. Preserve isolated test/tutorial behavior where appropriate.
- `dev/pathing.js`: `pathCreateRun()` initializes `bossId`, `currentNodeId`, `completedNodeIds`, `pendingNodeId`, `retryNodeId`, `effects`. `pathNormalizeRun()` restores saved run data. `pathPersistRun()` writes `selectedProfile.paths.branchingPath`. `pathOpen()` processes URL results, currently sets `retryNodeId` for losses and abandonment, and can restore pending encounters. Replace these retry/resume semantics. `pathResolveCurrentEncounter()` currently completes a node and sets `pathVictory` for a boss. `pathDrawVictory()` currently offers NEW PATH and MAIN MENU. Update to the territory completion flow below.
- `dev/profiles.js`: `createProfile()` initializes `achievements`, `classes`, `paths`, `savedDecks`, selected class and profile identity. `saveProfiles()` owns persistence. Preserve existing permanent data and coordinate any schema migration with Mike.
- `dev/mainMenu.js`, `dev/sketch.js`, `dev/combat/combat_testing.html`: integrate screen navigation and the existing cross-page combat handoff. Do not assume that a URL result alone proves a valid encounter outcome.

## Outcome contract
| Outcome | Run status | Next destination | Permanent progression |
|---|---|---|---|
| Minion defeated, more enemies in node | Active | Next encounter in same node | Retain earned awards |
| Final minion in node defeated | Active | Current territory map | Retain earned awards |
| Nonfinal territory boss defeated | Completed | Territory victory screen, then main menu | Record victory, completion, unlocks |
| Corrupted Wolf defeated | Completed | Final story victory screen, then main menu | Record victory, completion, story achievement |
| Player Sanity reaches zero | Failed | Defeat screen, then main menu | Retain prior awards; no completion |
| Fatal accepted risk event | Failed | Defeat screen, then main menu | Retain prior awards; no completion |
| End Adventure confirmed | Abandoned | Main menu | Retain prior awards; no completion |
| Restart Path confirmed | Abandoned old run | Fresh path for same class/territory | Retain prior awards; no completion for old run |
| Abandon/restart canceled | Active | Exact previous screen and state | No change |
| Risk event declined | Active | Minion alternative per #42 | No penalty or abandonment |

## Combat result detection
Use the authoritative outcome emitted by #39. Check lethal effects immediately after resolution, including direct attacks, periodic effects, replicated attacks, healing converted to damage and multi-hit abilities. Do not wait for an extra End Turn click. Enemy periodic damage resolves before player periodic damage; if the enemy dies, do not execute the player tick. Never resolve both victory and defeat for one encounter. Do not implement a second independent damage calculation in the result screen.

Once terminal, stop new cards, drag/drop, discard confirmation, AI decisions, delayed damage, animations that trigger effects, and turn transitions. Cosmetic animation may finish only if it cannot mutate gameplay. Capture a stable result before clearing transient state. A click or animation callback must not finalize the same encounter twice.

If a node contains sequential minions, a single enemy death does not complete the entire node until its required encounters are won. Coordinate exact node composition with #42. Each new encounter starts with player Sanity restored to the adventure-adjusted maximum, zero armor/energy, a fresh shuffled equipped deck and seven-card hand, with applicable adventure modifiers retained. Do not carry ordinary combat effects into the next encounter. Do not spawn a second enemy simultaneously.

## Encounter victory presentation
Show the defeated enemy's name and an unambiguous victory message. Display newly earned permanent rewards, if any, using the actual achievement system result rather than estimating them. For a completed minion node, provide a Return to Path action. If additional minions remain, use the agreed sequential encounter transition instead of prematurely completing the node. Mark the correct node complete exactly once; preserve previous path choices, event outcomes and adventure modifiers. The next legal node choices must match #42. No completed encounter can be replayed within that same run.

## Territory victory and final story completion
Each of the seven bosses completes its own territory run. The final Wolf is special only because it completes the story, not because it is the only completed adventure. Record one completed run for the active class per boss victory, including repeat victories. Distinct boss victories determine territory unlocks; repeat victories must not substitute for distinct bosses.

| Boss | Adventure achievement |
|---|---|
| Corrupted Bear | Breaking the Guardian |
| Corrupted Owl | Eyes in the Darkness |
| Corrupted Rabbit | Beyond the Shadows |
| Corrupted Deer | Fallen Divinity |
| Corrupted Spiky Beast | Breaking the Carapace |
| Corrupted Bird | Silencing the Song |
| Corrupted Wolf | The Forest Reclaimed |

First victory against any starting boss unlocks all four starting territories. All four distinct starting boss victories unlock Spiky Beast and Bird (Woodland Protector). All six distinct preceding boss victories unlock Wolf (Into the Darkness). Unlocked territories can be replayed by any class. Award eligible class-specific counterpart victories only when the correct playable class defeats its corresponding actual boss, never a minion. Mike owns exact achievement counters and card unlocks.

The result screen should identify the territory, boss, victory outcome, any newly unlocked territories, achievements and cards. A repeat victory with no new unlocks must still display completion correctly. Final Wolf victory should communicate story completion and retain access to replayable territories. Main Menu is the required exit; do not automatically launch the next territory. A new adventure is selected through normal navigation.

## Defeat and fatal events
Zero Sanity is a terminal run failure, regardless of encounter location or remaining enemies. Remove checkpoint language, retry-node state and adventure restart-in-place buttons. Show a defeat screen identifying the failed encounter or fatal event, with a clear explanation that the adventure has ended and permanent rewards earned so far are retained. The only required continuation is Main Menu. The player may choose another adventure afterward, but cannot resume the failed path, reroll its event, retry the same fight in place or preserve its temporary modifiers.

Fatal dangerous events (5% conditional chance in #42) use the same run-failure lifecycle without requiring combat. Do not award a boss victory or completed run. Declining a deal is not a fatal event, a loss, or abandonment; it leads to the minion alternative specified by Julian.

## Abandonment and restart integration
Provide a shared termination interface for Mike's Settings controls, accessible from both adventure map and combat. Suggested API names are illustrative, not mandatory: `finishAdventure(result)`, `requestAbandon()`, `confirmAbandon()`, `restartAdventure()`.

Before abandonment or restart, show a modal confirmation explaining loss of temporary path progress and retention of permanent rewards. Cancel closes the modal and restores the exact previous state, including selected cards, hand, energy, current turn and path node. While modal is open, underlying gameplay input is blocked and asynchronous gameplay must not advance. Coordinate pause/resume behavior with Rene and Mike.

Confirmed End Adventure terminates the run and returns to main menu. Confirmed Restart Path terminates the old run as abandoned and creates a fresh run using the same profile, class, territory and equipped deck. It is not a victory or completion. Reset path position, completed nodes, event outcomes, encounter state, and temporary modifiers. Generate new event and minion corruption choices; randomness may coincidentally produce the same outcomes. Do not reset achievements or settings. No confirmation is needed to acknowledge a terminal victory or defeat.

## State retention and cleanup
| Preserve | Clear on terminal outcome |
|---|---|
| Profile identity and selected class | Active run and pending encounter |
| Achievements and earned card unlocks | Current path position and retry markers |
| Lifetime achievement progress | Temporary event buffs/curses |
| Unlocked territories and distinct boss victories | Hand, draw pile, discard pile and combat energy |
| Completed run and counterpart counters | Armor, combat buffs/debuffs and enemy state |
| Saved decks and equipped deck selection | Event rolls, minion corruption and temporary UI state |
| Global music, sound and brightness settings | Pending timers, callbacks and stale result parameters |

A fresh adventure begins with base maximum/current Sanity 100, zero armor/energy, no temporary effects, and the selected equipped deck. Apply newly earned adventure modifiers only as the new adventure progresses. Do not restore old path state from profile storage after a terminal result. No active-adventure save/resume feature is required. The existing cross-page handoff may use transient state, but must not make a failed or abandoned run resumable. Older stored retry/pending state must not revive an old run. Preserve unrelated profile fields during migration.

## Reliable result handoff and persistence
Associate each run and encounter with a unique identity and active profile, class and territory. Validate a result against the pending encounter before accepting it. Reject stale, duplicated, mismatched or malformed results, including a result from a prior run or another profile. URL parameters alone must not award progression. Remove consumed result parameters from navigation history using the existing approach where appropriate. Browser Back, refresh and repeated clicks must not duplicate completion or revive a terminal run.

Commit permanent progression before discarding the active run state or navigating away. Coordinate idempotent award and completion handling with Mike; avoid double-counting if combat and path pages both observe a result. If saving fails, do not falsely announce a durable unlock or silently lose earned progress. Preserve enough result information to report the failure and allow safe persistence retry without replaying combat or re-awarding. Exact transaction/storage schema is a coordination decision, not a requirement to build a backend. This is a local browser game.

Standalone test battles and tutorials must not award adventure progression or alter an active run. Keep profile isolation: no result for profile A may mutate profile B, even if the selected profile changes between screens.

## Visual and navigation requirements
Use the existing 1000 x 650 canvas and forest theme. Distinguish encounter victory, territory victory, final story victory, defeat and confirmation visually and textually. Keep controls readable, visible and non-overlapping, including long enemy names and multiple rewards. Do not require a new art asset for every result screen. Exact layout, wording and animation are delegated to Sammy. Integrate music transitions with Mike: result presentation must not start duplicate tracks, and returning to main menu restores main-menu music. Honor brightness and audio settings. Do not use color alone to communicate outcome.

## Acceptance tests
- [ ] 01. Direct lethal player attack immediately ends the encounter.
- [ ] 02. Lethal replicated or multi-hit attack cannot execute subsequent gameplay effects after termination.
- [ ] 03. Enemy periodic lethal tick resolves before player tick; victory prevents the player tick.
- [ ] 04. Player lethal damage ends the run without an additional turn.
- [ ] 05. Terminal encounter cannot accept a card drag or End Turn.
- [ ] 06. Delayed enemy action cannot mutate a terminal encounter.
- [ ] 07. First minion of a multi-minion node does not prematurely complete the node.
- [ ] 08. Final minion victory completes exactly the correct node.
- [ ] 09. Return to Path preserves active adventure effects and legal branches.
- [ ] 10. Next encounter restores Sanity to adjusted maximum and clears combat-only effects.
- [ ] 11. Each of the seven bosses independently completes a run.
- [ ] 12. First starting boss victory unlocks all four starting territories.
- [ ] 13. Four distinct starting victories unlock both advanced territories.
- [ ] 14. Repeated starting boss victories do not substitute for distinct bosses.
- [ ] 15. Six distinct preceding victories unlock Wolf.
- [ ] 16. Wolf victory displays story completion and records one run.
- [ ] 17. Repeat boss victory counts one run without duplicating a one-time award.
- [ ] 18. Minion victory cannot award a counterpart boss victory.
- [ ] 19. Correct counterpart boss victory is attributed to the active class.
- [ ] 20. Victory screen displays actual newly earned rewards and unlocks.
- [ ] 21. Victory with no new rewards still displays a valid result.
- [ ] 22. Defeat against a minion returns to main menu, not checkpoint.
- [ ] 23. Defeat against a boss returns to main menu, not checkpoint.
- [ ] 24. Fatal event produces defeat without launching combat.
- [ ] 25. Declining an event does not terminate the run.
- [ ] 26. Cancel abandonment on map preserves exact run state.
- [ ] 27. Cancel abandonment in combat preserves exact combat state.
- [ ] 28. Confirmation blocks underlying input and gameplay callbacks.
- [ ] 29. Confirm End Adventure from map clears temporary state.
- [ ] 30. Confirm End Adventure from combat cancels pending actions.
- [ ] 31. Confirm Restart Path starts fresh with same class, territory and deck.
- [ ] 32. Restart/abandon/defeat never increments completed-run count.
- [ ] 33. Earned achievements and unlocked cards survive all terminal outcomes.
- [ ] 34. Saved/equipped decks and settings survive all terminal outcomes.
- [ ] 35. New run begins at 100/100 Sanity before new event modifiers, zero armor and energy.
- [ ] 36. Refresh or Back cannot revive a failed or abandoned run.
- [ ] 37. Duplicate result cannot double-count completion or unlocks.
- [ ] 38. Stale or malformed result cannot advance a new run.
- [ ] 39. Result for profile A cannot alter profile B.
- [ ] 40. Standalone test/tutorial combat cannot award adventure progress.
- [ ] 41. Simulated persistence failure is reported and retry cannot duplicate awards.
- [ ] 42. Result screens and modal controls remain readable and functional at 1000 x 650.

## Task breakdown
| Task | Hours |
|---|---:|
| Outcome detection and integration | 2 |
| Encounter victory, defeat, territory and story result screens | 6 |
| Main menu navigation and abandonment confirmation | 3 |
| Retained unlocks, cleanup and fresh run initialization | 2 |
| Total | 13 |

## Definition of done
- [ ] All outcome paths integrated with #39–#42 and achievement/settings owners.
- [ ] No checkpoint retries or in-place adventure combat restarts remain.
- [ ] Permanent rewards persist exactly once; temporary state is cleaned up correctly.
- [ ] Automated non-GUI lifecycle tests and manual screen/navigation tests documented; contribute to sprint-wide 90% non-GUI coverage target.
- [ ] Style issues addressed, code reviewed, committed and pushed; QA receives exact commit and reproduction steps for any outstanding defect.
- [ ] No additional save/resume mode, reward economy or unapproved scope introduced.
