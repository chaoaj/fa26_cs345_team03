# Sprint 5 Plan

## Team and Sprint Information

| Field | Your answer |
|---|---|
| Team name | fa26_cs345_team03 |
| Team members | Mike, Rene, Sammy, Julian, Jacob |
| Project | Whimsy & Woe |
| Sprint | Sprint 5 |
| Sprint start date | 2026-12-07 |
| Sprint end date (demo day) | 2026-12-11 |
| GitHub Projects link | https://github.com/users/chaoaj/projects/7 |

## 1. Sprint Goal

Complete and validate the integrated territory adventure experience, from class and deck selection through combat, risk events, boss victories and permanent rewards. Demonstrate functional settings, enemy artwork and music on the exact committed and pushed build.

### 1.1 Value to Stakeholders

Players receive a coherent, replayable deckbuilding adventure with distinct enemies, meaningful choices, persistent progression and readable feedback. Stakeholders can evaluate the integrated game and documented release evidence.

## 2. GitHub Projects Setup Checklist

- [x] Created Sprint 5 iteration.
- [x] Assigned all ten backlog items to Sprint 5.
- [x] Verified story points and owners; total 105 points.
- [x] Acceptance criteria and task estimates in issue bodies and linked specifications.
- [ ] Confirm task breakdowns also appear in issue comments as required by the template.
- [ ] Started sprint: set all selected items to In Progress (currently verified Todo).

## 3. Sprint Backlog Summary

| # | User story | Story points | GitHub issue |
|---|---|---:|---|
| 1 | As a player, I want to use reliable turn and card rules so that combat outcomes are consistent. | 23 | [#39](https://github.com/chaoaj/fa26_cs345_team03/issues/39) |
| 2 | As a player, I want to see combat statistics and effects so that I can make informed decisions. | 7 | [#40](https://github.com/chaoaj/fa26_cs345_team03/issues/40) |
| 3 | As a player, I want to face strategic and distinct enemies so that encounters are challenging. | 8 | [#41](https://github.com/chaoaj/fa26_cs345_team03/issues/41) |
| 4 | As a player, I want to choose branching territories and risk events so that my decisions matter. | 13 | [#42](https://github.com/chaoaj/fa26_cs345_team03/issues/42) |
| 5 | As a player, I want to receive clear adventure outcomes so that I understand my progress. | 7 | [#43](https://github.com/chaoaj/fa26_cs345_team03/issues/43) |
| 6 | As a player, I want to earn permanent rewards so that I can expand my deck. | 13 | [#44](https://github.com/chaoaj/fa26_cs345_team03/issues/44) |
| 7 | As a player, I want to adjust settings and manage adventures so that I can control my experience. | 8 | [#45](https://github.com/chaoaj/fa26_cs345_team03/issues/45) |
| 8 | As a player, I want to hear unique boss music so that each battle has a distinct atmosphere. | 8 | [#46](https://github.com/chaoaj/fa26_cs345_team03/issues/46) |
| 9 | As a player, I want to see finished enemy cards so that I can recognize their abilities. | 13 | [#47](https://github.com/chaoaj/fa26_cs345_team03/issues/47) |
| 10 | As a player, I want to play a validated game so that major defects are caught before release. | 5 | [#48](https://github.com/chaoaj/fa26_cs345_team03/issues/48) |
| | **Total** | **105** | |

## 4. Work Distribution

| Team member | Tasks | Story points | Hours |
|---|---:|---:|---:|
| Mike | 14 | 42 | 44 |
| Rene | 9 | 30 | 45 |
| Julian | 9 | 21 | 42 |
| Sammy | 4 | 7 | 13 |
| Jacob | 4 | 5 | 15 |
| **Total** | **40** | **105** | **159** |

**Is the work split fairly?** No, estimated hours are uneven. Existing agreed ownership is retained; capacity and integration risks should be raised promptly. Each feature owner supplies tests and fixes their own defects.

## 5. Sprint Backlog Items and Work Plan

### Item 1: Combat System

**User story:** As a player, I want to use reliable turn and card rules so that combat outcomes are consistent.

**Story points:** 23 | **Owner:** Rene | **Issue:** [#39](https://github.com/chaoaj/fa26_cs345_team03/issues/39)

**Acceptance criteria:** [Full technical specification](../docs/sprint5/01_CombatSystem.md). All applicable acceptance checks below must be satisfied; unchecked boxes are planned, not verified.

- [ ] Valid player and enemy decks initialize with 7 hand / 33 draw / 0 discard; independent shuffle; 40 conserved each.
- [ ] Invalid deck, missing ability, invalid phase and insufficient energy are rejected safely.
- [ ] Player can play multiple affordable cards, including zero-cost energy; no automatic mid-turn draw.
- [ ] Confirm discard subset, skip all, cancel and discard all produce correct hand and pile counts.
- [ ] Enemy plays energy before combat, at most one combat, retains/discards legally, skips if unaffordable.
- [ ] Enemy cannot use a card outside its hand; played cards revealed once, hidden hand not revealed.
- [ ] Round reset combines nonempty draw and discard piles, shuffles independently and refills to seven without shuffling retained cards.
- [ ] Repeated rounds conserve cards; empty pile handling terminates safely.
- [ ] Energy resets on both sides; armor persists; new encounter clears armor and ordinary statuses.
- [ ] 100 base with +50%, +25%, -20% gives 155; damage never negative; armor and piercing correctly handled.
- [ ] Healing clamps to maximum, reports actual restoration, respects reductions and prohibitions.
- [ ] Bear Bleed 3 ticks 3 then 2 then 1; Crushing Claws consumes remaining stacks once.
- [ ] Bear Fury consumes exactly two attacks; Charge, Roar and flat reductions consume once; Counter Claw and Unbreakable expire correctly; Winter Slumber ends actions.
- [ ] Owl two-cost attack preserves Insight; three-cost at 100 consumes, at 101 does not; four-cost at 101 consumes; Perfect Foresight preserves once.
- [ ] Rabbit combo counts successful energy/combat plays, discount clamps at zero, overcharge spends correct energy; poison refresh and expiration correct.
- [ ] Wolf 100/200/250% chance yields expected copies under seeded RNG; no recursion; round reset works.
- [ ] Bear boss Decay persists, reduction durations correct, cannot heal or gain armor.
- [ ] Owl boss Exhaustion and temporary recovery apply and expire correctly; piercing and bypass flags work.
- [ ] Deer offensive healing damages player; self-healing without Withering damages Deer, with Withering restores; player healing blocked only applicable phase.
- [ ] Spikes absorb only available allowance, reset allowance next phase, transfer Corruption, purification works at full Sanity.
- [ ] Bird Flight blocks direct but not periodic damage; Greed at >50%, not exactly 50%; both expire correctly.
- [ ] Rabbit boss Leeching Poison heals actual damage after armor and overkill; halving follows confirmed rule.
- [ ] Wolf inherited abilities from all six sources resolve with no recursion; Instability 0/1/2 and rarity penalties correct.
- [ ] Every minion starts at 150; 25/50/75% variants selected once; same boss deck and hooks; damage/healing scale once; costs/stacks unchanged.
- [ ] Enemy periodic lethal prevents player tick; player periodic lethal ends adventure; no simultaneous result.
- [ ] Direct lethal, multi-hit lethal, self-damage and counter lethal stop later actions and emit exactly one result.
- [ ] Adventure modifiers persist between encounters, reset on new adventure; new encounter restores current maximum Sanity.
- [ ] Settings pause/cancel preserves state; restart/abandon cancels stale callbacks.
- [ ] All 60 playable combat abilities and all catalog energy/boss abilities have deterministic integration coverage; no missing handler.
- [ ] Achievement events use actual resolved values, no duplicate events, no test-mode progression.
- [ ] Existing tutorial and boss testing remain functional; final production combat tested on deployed commit.

**Tasks:**

| Task | Estimate (hours) | Assigned to |
|---|---:|---|
| Initialization, phases, Sanity, shuffle and draw | 8 | Rene |
| Player restrictions, discard and retention | 8 | Rene |
| Enemy restrictions and action sequence | 7 | Rene |
| Round recycling and replenishment | 4 | Rene |
| Tests | 3 | Rene |
| **Total** | **30** | |

### Item 2: Combat Interface

**User story:** As a player, I want to see combat statistics and effects so that I can make informed decisions.

**Story points:** 7 | **Owner:** Rene | **Issue:** [#40](https://github.com/chaoaj/fa26_cs345_team03/issues/40)

**Acceptance criteria:** [Full technical specification](../docs/sprint5/02_CombatInterface.md). All applicable acceptance checks below must be satisfied; unchecked boxes are planned, not verified.

- [ ] Player and enemy show correct current/max Sanity at initialization, damage, healing and zero.
- [ ] Animated bars converge without numerical lag or state mutation.
- [ ] Adventure max Sanity changes player display only; minion remains 150.
- [ ] Both energy displays update after generation, spending and round reset.
- [ ] Both armor displays update after generation, absorption and encounter reset.
- [ ] Unaffordable card shows correct effective cost and remains inspectable.
- [ ] Rabbit discounted zero-cost and overcharge feedback match engine.
- [ ] Player action, discard, enemy action and round resolution labels match engine.
- [ ] Discard selection, Confirm, Skip and Cancel reflect actual retained cards.
- [ ] Illegal inputs disabled during shuffle, enemy phase, resolution and result.
- [ ] Enemy reveals energy before combat and at most one combat card.
- [ ] Enemy hidden hand and draw order never exposed.
- [ ] Bear Bleed ticks and decreases correctly in display.
- [ ] Bear Fury remaining attacks and Charged consumption update once.
- [ ] Bear Roar, Bear Hug, Unbreakable and Counter Claw show correct duration/owner.
- [ ] Winter Slumber transitions to discard feedback.
- [ ] Owl Insight at 75%, 100%, 125% explains correct eligibility.
- [ ] Perfect Foresight preservation appears and disappears correctly.
- [ ] Rabbit combo resets; Poison refresh and expiration match resolver.
- [ ] Wolf 100%, 200%, 250% chance shows guaranteed/remainder values.
- [ ] Wolf replicated effects appear once per actual resolution.
- [ ] Corrupted Bear Decay and healing/armor restrictions visible.
- [ ] Corrupted Owl pending/temporary Exhaustion and bypass distinguishable.
- [ ] Deer Withering on each owner explains opposite healing behavior.
- [ ] Spikes stacks and absorption allowance display independently.
- [ ] Purification removes appropriate spikes without hiding transferred Corruption.
- [ ] Bird Flight and Greed show restrictions and expire at correct boundary.
- [ ] Leeching Poison distinct from ordinary Poison and follows engine ticks.
- [ ] Wolf Instability 0/1/2 and inherited statuses displayed correctly.
- [ ] Each of seven minions displays all three possible corruption levels correctly in deterministic tests.
- [ ] All universal energy cards and boss energy cards show catalog descriptions and actual secondary effects.
- [ ] Adventure modifiers show additive totals, persist between encounters and clear on new run.
- [ ] Tooltip stays within canvas at all edges and wraps long descriptions.
- [ ] Simultaneous player/enemy effects do not obscure hand or controls.
- [ ] Large stack counts and long boss/card names remain readable.
- [ ] Log records actual events once and remains bounded.
- [ ] Hover/render does not mutate state, consume RNG or trigger progression.
- [ ] Settings overlay blocks combat input and restores unchanged state on close.
- [ ] Terminal result disables combat controls and stale tooltips.
- [ ] All four classes, seven bosses and seven minions remain visually usable at 1000 × 650.
- [ ] Automated non-GUI status formatting/snapshot tests and manual visual regression evidence are included.
- [ ] All acceptance tests pass or blockers are explicitly documented before review.
- [ ] Coordinate status/phase contract with #39 and AI, pathing, achievements, settings and QA owners.
- [ ] No duplicate rules engine, hidden information leak or regression of existing interactions.
- [ ] Contribute automated tests toward sprint-wide >=90% non-GUI coverage; report measured coverage, not just test count.
- [ ] Fix relevant style errors; commit and push reviewed code and tests; demonstrate exact pushed commit.

**Tasks:**

| Task | Estimate (hours) | Assigned to |
|---|---:|---|
| Numerical Sanity | 2 | Rene |
| Status indicators | 5 | Rene |
| Tooltips and adventure effects | 4 | Rene |
| Dynamic updates and tests | 4 | Rene |
| **Total** | **15** | |

### Item 3: Enemy AI

**User story:** As a player, I want to face strategic and distinct enemies so that encounters are challenging.

**Story points:** 8 | **Owner:** Julian | **Issue:** [#41](https://github.com/chaoaj/fa26_cs345_team03/issues/41)

**Acceptance criteria:** [Full technical specification](../docs/sprint5/03_EnemyAI.md). All applicable acceptance checks below must be satisfied; unchecked boxes are planned, not verified.

- [ ] All seven bosses and seven minions use legal persistent hands; no cards outside hand played.
- [ ] All decks contain 40 physical cards, 20 combat and 20 energy; retain/discard/recycle conserves cards.
- [ ] Energy before combat; no negative energy, no arbitrary three-energy-card cap; at most one native combat card.
- [ ] Guaranteed lethal selected over nonlethal setup when legal; armor and piercing considered.
- [ ] No affordable combat: safe skip, useful retention and discard; all-energy/all-combat hands terminate.
- [ ] No hidden player information or live-state mutation during evaluation.
- [ ] Bear Decay and threshold scenarios, healing/armor restrictions and modifier expiration.
- [ ] Owl Exhaustion recovery, bypass, piercing and pending effects.
- [ ] Deer self-Withering setup and healing legality, player Withering expiration.
- [ ] Spiky Beast allowance, conversion, transfer and purification scenarios.
- [ ] Bird Flight/Greed, exact 50% threshold, periodic damage and attack restrictions.
- [ ] Rabbit poison refresh/halving confirmed, actual-damage healing and armor/overkill.
- [ ] Wolf all six inherited sources, rarity shifts, Instability 0/1/2, no recursion, correct expiration.
- [ ] Each of 21 minion boss/effectiveness combinations starts at 150, uses correct deck and scales once.
- [ ] Minion damage before armor; energy, stacks and duration unchanged; no reroll.
- [ ] Enemy-first periodic resolution; lethal stops remaining actions; one terminal result.
- [ ] Played card reveals and status updates reflect actual actions, hidden hand stays hidden.
- [ ] Settings pause/cancel, restart and abandonment cannot trigger stale enemy actions.
- [ ] Seeded tests exercise each boss policy and all catalog handlers; test mode awards no achievements.
- [ ] Production combat and boss test harness work on final pushed commit.

**Tasks:**

| Task | Estimate (hours) | Assigned to |
|---|---:|---|
| Selection and lethal evaluation | 3 | Julian |
| Energy, retention and discard | 3 | Julian |
| Boss and minion policies | 6 | Julian |
| Scenario tests | 3 | Julian |
| **Total** | **15** | |

### Item 4: Adventure Pathing

**User story:** As a player, I want to choose branching territories and risk events so that my decisions matter.

**Story points:** 13 | **Owner:** Julian | **Issue:** [#42](https://github.com/chaoaj/fa26_cs345_team03/issues/42)

**Acceptance criteria:** [Full technical specification](../docs/sprint5/04_AdventurePathing.md). All applicable acceptance checks below must be satisfied; unchecked boxes are planned, not verified.

- [ ] Fresh Bear profile can select Bear territory; Owl, Rabbit and Wolf selection grant their respective starting territories (Wolf grants Deer, not Wolf boss).
- [ ] All four playable classes remain selectable regardless of progression.
- [ ] First starting boss victory unlocks all four starting territories.
- [ ] Repeating Bear four times does not unlock advanced territories.
- [ ] Four distinct starting boss victories unlock both advanced territories; neither alone unlocks Wolf.
- [ ] Six distinct preceding victories unlock Wolf; Wolf victory records story completion.
- [ ] Any class can revisit an unlocked territory; a single class can complete all seven.
- [ ] Locked territory cannot launch through direct selection-handler invocation.
- [ ] Profile A progression never appears in profile B; existing saved decks survive migration.
- [ ] Fresh run starts at start node with no effects, base 100 Sanity and selected equipped deck.
- [ ] Only connected, unresolved child nodes can be selected; no branch farming.
- [ ] Every legal route reaches its territory boss and contains at most two event opportunities.
- [ ] All seven territory IDs launch correct boss and minion identities/backgrounds.
- [ ] Every minion begins at 150 Sanity regardless of player maximum Sanity modifiers.
- [ ] Forced RNG produces each of the three minion multipliers; repeated rendering leaves it unchanged.
- [ ] Ordinary/dangerous generation boundaries and all outcome probability boundaries pass deterministic tests.
- [ ] Ordinary events never cause instant defeat; dangerous events can cause instant defeat.
- [ ] Inspecting an event changes no stats and does not consume the offer; revisiting preserves its terms.
- [ ] Declining applies no effect and requires a minion victory to advance.
- [ ] Accepted deal resolves once despite double click or duplicate callback.
- [ ] Each of four attributes independently supports both buff magnitudes and the curse magnitude.
- [ ] Two dangerous buffs yield 500% base; two curses yield 50%; ordinary buff plus curse yields 175%.
- [ ] Different attributes do not modify one another; enemy stats are unaffected by player event modifiers.
- [ ] Adventure damage combines additively with ordinary percentage modifiers through #39.
- [ ] Next encounter starts at effective maximum Sanity, clears combat-only effects and preserves adventure effects.
- [ ] Map and combat displays agree on active effects and totals.
- [ ] Minion victory advances exactly one node; boss victory completes exactly one run and grants permanent progression.
- [ ] Combat loss and fatal event end the entire run without retry or completion credit.
- [ ] Abandonment and restart clear temporary effects but preserve earned permanent unlocks.
- [ ] Stale, mismatched and repeated encounter results cannot advance a run or duplicate a reward.
- [ ] Fresh territory entry after victory starts with no previous territory effects.
- [ ] Manual browser checks confirm readable map, event odds, locked territory requirements and navigation at 1000×650.

**Tasks:**

| Task | Estimate (hours) | Assigned to |
|---|---:|---|
| Branching structure and events | 8 | Julian |
| Combat connections | 4 | Julian |
| Adventure effects | 9 | Julian |
| Return and new run | 3 | Julian |
| Tests | 3 | Julian |
| **Total** | **27** | |

### Item 5: Adventure Completion

**User story:** As a player, I want to receive clear adventure outcomes so that I understand my progress.

**Story points:** 7 | **Owner:** Sammy | **Issue:** [#43](https://github.com/chaoaj/fa26_cs345_team03/issues/43)

**Acceptance criteria:** [Full technical specification](../docs/sprint5/05_AdventureCompletion.md). All applicable acceptance checks below must be satisfied; unchecked boxes are planned, not verified.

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
- [ ] All outcome paths integrated with #39–#42 and achievement/settings owners.
- [ ] No checkpoint retries or in-place adventure combat restarts remain.
- [ ] Permanent rewards persist exactly once; temporary state is cleaned up correctly.
- [ ] Automated non-GUI lifecycle tests and manual screen/navigation tests documented; contribute to sprint-wide 90% non-GUI coverage target.
- [ ] Style issues addressed, code reviewed, committed and pushed; QA receives exact commit and reproduction steps for any outstanding defect.
- [ ] No additional save/resume mode, reward economy or unapproved scope introduced.

**Tasks:**

| Task | Estimate (hours) | Assigned to |
|---|---:|---|
| Outcome detection | 2 | Sammy |
| Result screens | 6 | Sammy |
| Navigation and abandonment | 3 | Sammy |
| Unlock retention and reset | 2 | Sammy |
| **Total** | **13** | |

### Item 6: Achievements

**User story:** As a player, I want to earn permanent rewards so that I can expand my deck.

**Story points:** 13 | **Owner:** Mike | **Issue:** [#44](https://github.com/chaoaj/fa26_cs345_team03/issues/44)

**Acceptance criteria:** [Full technical specification](../docs/sprint5/06_Achievements.md). All applicable acceptance checks below must be satisfied; unchecked boxes are planned, not verified.

- [ ] Catalog has exactly 53 unique IDs, 44 unique reward cards, nine adventure achievements, 11 per class.
- [ ] All existing reward IDs match source cards; every locked card has one reward and every reward resolves to a valid card.
- [ ] Fresh profile has 42 starting designs; all 44 rewards locked; all four classes selectable.
- [ ] All 44 class requirements are tested individually at threshold minus one, exact threshold and repeated evaluation; all nine adventure requirements tested.
- [ ] Bear armor gain counts actual generated armor; spending armor does not reduce lifetime progress; peak 40 qualifies.
- [ ] Bleed damage excludes absorbed damage and overkill; direct damage is not credited as Bleed.
- [ ] Full Sanity and below-half victory tests use modified max; exactly half fails below-half test.
- [ ] Owl Insight gain/consumption distinguished; preserved Insight is not consumed; 99/100/101 consumption boundary tested.
- [ ] Owl single attack thresholds and Heavy Energy cost rule tested after semantic clarification.
- [ ] Rabbit Poison refresh adds zero progress; positive stack additions count; peak and cumulative metrics independent.
- [ ] Rabbit successful zero-cost combat counted, failed plays and Energy excluded from zero-cost combat counter.
- [ ] Rabbit 5/7 card turn goals reset between turns; replicated effects not counted as card plays.
- [ ] Wolf 100/200% chance thresholds, 3 copies in one turn, two copies of one ability, actual Packmate healing and cumulative copies tested.
- [ ] Minion wins count encounter goals but never counterpart or territory wins.
- [ ] Wrong class boss victory grants adventure progress but not another class's mastery.
- [ ] Repeated starting boss wins cannot unlock advanced territories without four distinct bosses.
- [ ] First starting victory unlocks all starting territories; four distinct unlock advanced; six distinct unlock final; final marks story completed.
- [ ] One class can finish all seven territories; Wolf can earn Call of the Pack before final boss access.
- [ ] One territory victory increments completed runs exactly once even if result callback repeats.
- [ ] Immediate reward saved and visible before later defeat, abandonment or fatal event; no rollback.
- [ ] Reload and profile switching preserve independent progress and decks; missing legacy fields migrate safely.
- [ ] Existing completed IDs remain unlocked after migration, including legacy Bear IDs.
- [ ] Multiple rewards from one action persist once each and notifications queue correctly.
- [ ] Test battles, invalid actions, UI redraws and repeated callbacks do not inflate progress.
- [ ] Locked card rejected by deck builder and validation; earned Energy usable by all classes, earned combat only matching class.
- [ ] Achievement screen counts, progress, rewards and navigation correct; no clipping or stale profile display.
- [ ] Active deck/hand unchanged by newly earned reward; saved/equipped decks retained.
- [ ] Non-GUI tests included in sprint coverage report (target at least 90% across non-GUI code); style checks run and failures addressed or documented.

**Tasks:**

| Task | Estimate (hours) | Assigned to |
|---|---:|---|
| Catalog and screen | 4 | Mike |
| Tracking and awards | 4 | Mike |
| Deck and profile integration | 4 | Mike |
| Notifications and tests | 3 | Mike |
| **Total** | **15** | |

### Item 7: Settings

**User story:** As a player, I want to adjust settings and manage adventures so that I can control my experience.

**Story points:** 8 | **Owner:** Mike | **Issue:** [#45](https://github.com/chaoaj/fa26_cs345_team03/issues/45)

**Acceptance criteria:** [Full technical specification](../docs/sprint5/07_Settings.md). All applicable acceptance checks below must be satisfied; unchecked boxes are planned, not verified.

- [ ] Main menu Settings entry opens a working screen; Back and Escape return correctly.
- [ ] First launch uses 35% music, 50% effects, 100% brightness and both mutes off.
- [ ] Music slider supports 0, intermediate values and 100; displayed and stored values agree.
- [ ] Music mute preserves slider position; slider changes while muted remain silent; unmute restores latest value.
- [ ] Music mute during fade-in and fade-out immediately silences and stays silent.
- [ ] Rapid music changes and track transitions never create overlapping music or restart a track unnecessarily.
- [ ] Effects slider and mute affect button/damage sounds independently of music.
- [ ] Missing or unloaded sounds do not crash or prevent interaction.
- [ ] Brightness supports 50, 100 and 150 percent and applies immediately without double filtering.
- [ ] All major screens and seven boss backgrounds respect brightness; controls remain readable.
- [ ] Reload restores all settings, including mute and volume independently.
- [ ] Switching profiles does not change global settings or another profile's progression.
- [ ] Malformed/missing preference data falls back safely; unavailable storage does not crash.
- [ ] Restore Defaults restores only settings and updates current audio/display immediately.
- [ ] Settings overlay opens and closes from both path and combat without losing run state.
- [ ] Underlying card, end-turn and path-node inputs are blocked while overlay is open.
- [ ] Opening during an enemy action/animation does not duplicate, skip or corrupt resolution.
- [ ] Restart Path and End Adventure are hidden outside active adventures.
- [ ] Cancel either confirmation leaves the run unchanged.
- [ ] Confirm Restart Path creates a fresh run with same class, territory and equipped deck and clears temporary effects.
- [ ] Confirm End Adventure returns to main menu, clears run state and cannot resume the abandoned run.
- [ ] Both termination actions retain earned achievements, counters, cards, territories, decks and settings; neither awards completion.
- [ ] Repeated confirmation and stale callbacks cannot create duplicate runs or modify a terminated run.
- [ ] Music transitions correctly after restart/abandonment and settings do not change the selected boss track during ordinary overlay use.

**Tasks:**

| Task | Estimate (hours) | Assigned to |
|---|---:|---|
| Interface | 2 | Mike |
| Audio | 2 | Mike |
| Brightness | 1 | Mike |
| Overlay | 1 | Mike |
| Restart and abandon | 1 | Mike |
| Tests | 1 | Mike |
| **Total** | **8** | |

### Item 8: Boss Soundtracks

**User story:** As a player, I want to hear unique boss music so that each battle has a distinct atmosphere.

**Story points:** 8 | **Owner:** Mike | **Issue:** [#46](https://github.com/chaoaj/fa26_cs345_team03/issues/46)

**Acceptance criteria:** [Full technical specification](../docs/sprint5/08_BossSoundtracks.md). All applicable acceptance checks below must be satisfied; unchecked boxes are planned, not verified.

- [ ] All seven distinct original MP3 files are committed and each maps to the correct existing boss ID.
- [ ] Each boss plays its own theme in a real adventure encounter; test all seven individually.
- [ ] Each of the seven boss-derived minions plays adventure music, regardless of corruption strength.
- [ ] Existing menu, deck builder and path music still works without regression.
- [ ] Each boss track loops audibly without clipping or a conspicuous boundary; audition at least one complete loop per track.
- [ ] Repeated render updates and opening/closing settings do not restart the current track.
- [ ] Navigation from path to boss, boss to result, result to menu, and restart/abandonment produces the correct track without overlapping music.
- [ ] Rapid navigation during a fade leaves only the latest requested track playing; no stale timer restores a previous track.
- [ ] Volume changes, mute/unmute, zero volume and reload respect #45 settings, including changes during fades.
- [ ] Simulated missing/invalid boss MP3 falls back to adventure without crashing; missing fallback remains silent without infinite retry. Blocked autoplay recovers on permitted interaction.
- [ ] Local and deployed builds load all ten tracks; verify browser console/network and record the tested commit.

**Tasks:**

| Task | Estimate (hours) | Assigned to |
|---|---:|---|
| Composition | 6 | Mike |
| Integration | 2 | Mike |
| **Total** | **8** | |

### Item 9: Boss Card Artwork

**User story:** As a player, I want to see finished enemy cards so that I can recognize their abilities.

**Story points:** 13 | **Owner:** Mike | **Issue:** [#47](https://github.com/chaoaj/fa26_cs345_team03/issues/47)

**Acceptance criteria:** [Full technical specification](../docs/sprint5/09_BossCardArtwork.md). All applicable acceptance checks below must be satisfied; unchecked boxes are planned, not verified.

- [ ] Every catalog entry has a matching finished PNG and non-null image reference.
- [ ] Existing accurate artwork is reused; no missing or broken assets.
- [ ] All cards match existing dimensions, layout and rarity styling.
- [ ] Names, costs and effect descriptions match approved mechanics.
- [ ] Every illustration clearly corresponds to its ability and boss.
- [ ] All seven bosses reveal correct combat and energy artwork.
- [ ] All seven minions reuse corresponding boss cards.
- [ ] Wolf inherited ability reveal uses the source card artwork when shown.
- [ ] Hover and normal-size cards remain legible without clipping.
- [ ] No changes to deck counts, IDs, costs or mechanics solely for artwork.
- [ ] Player cards remain unchanged.
- [ ] Case-sensitive paths work on deployed GitHub Pages.
- [ ] All assets and catalog changes are committed and pushed.
- [ ] Record tested commit and any unresolved artwork defects.

**Tasks:**

| Task | Estimate (hours) | Assigned to |
|---|---:|---|
| Artwork production | 10 | Mike |
| Integration | 3 | Mike |
| **Total** | **13** | |

### Item 10: Gameplay Testing

**User story:** As a player, I want to play a validated game so that major defects are caught before release.

**Story points:** 5 | **Owner:** Jacob | **Issue:** [#48](https://github.com/chaoaj/fa26_cs345_team03/issues/48)

**Acceptance criteria:** [Full technical specification](../docs/sprint5/10_GameplayTesting.md). All applicable acceptance checks below must be satisfied; unchecked boxes are planned, not verified.

- [ ] C01: Both decks contain 40 cards; both initial hands contain seven after one shuffle; card conservation holds across draw, hand, discard and resolving card.
- [ ] C02: Player starts at base 100 Sanity before adventure modifiers; armor and energy start at zero. One enemy only.
- [ ] C03: Play multiple affordable player combat cards and energy cards; reject unaffordable actions without mutation. No mid-turn replenishment.
- [ ] C04: Discard selected unused cards or skip; retained cards survive. Canceling discard confirmation does not advance the turn.
- [ ] C05: Enemy plays energy before at most one combat card, retains useful cards, and can pass legally when no attack is affordable.
- [ ] C06: End round resolves enemy periodic damage first; if lethal, do not apply subsequent player tick. Immediate lethal player damage terminates the encounter. No simultaneous result or duplicate reward.
- [ ] C07: Both energies reset; discard piles recycle into their respective draw piles and shuffle even when draw cards remain; replenish to seven without duplicating retained cards.
- [ ] C08: Armor absorbs damage and persists within an encounter. Actual damage and healing clamp to valid Sanity; healing cannot exceed maximum.
- [ ] C09: Additive percentage modifiers: base 100 with +50%, +25%, -20% gives 155 before applicable armor/flat effects. Test agreed rounding and ordering with feature owner.
- [ ] C10: Repeated clicks, animation overlap, stale callbacks and phase changes cannot resolve cards or advance turns twice.
- [ ] Bear: one-energy combat, permanent armor, bleed tick/decrement, healing, Primal Fury consumption, Winter Slumber phase termination, Counter Claw trigger, Crushing Claws bleed consumption. Check locked cards become usable only after their reward.
- [ ] Owl: Insight accumulates and persists; two-cost attacks do not consume it; three-cost attacks use it only at eligible thresholds; four-plus-cost attacks use it at any percentage. Test exactly 100%, above 100%, and Perfect Foresight preservation.
- [ ] Rabbit: combo increments on legal plays, resets at round end, effective costs never negative; zero-cost and overcharge behavior, multi-hit attacks, poison refresh/expiration, Blood Remedy healing. Check no double counting from multi-hit or replicated effects.
- [ ] Wolf: packmate chance at 0%, 100%, 200%, 250% (deterministic remainder); energy timing, copied effects, nonrecursive replication, round reset. Check actual resolved copies rather than attempted copies.
- [ ] All seven bosses use legal 40-card decks (20 combat/20 energy), seven-card hands and at most one combat action per turn. Test every actual catalog entry; current artwork inventory in #47 is 116 unique designs, not 140. Confirm catalog changes with owner.
- [ ] AI prioritizes legal lethal actions, generates energy before spending, retains useful cards and does not read hidden player hand or future RNG.
- [ ] Bear: Decay persistence, thresholds and inability to heal or gain armor.
- [ ] Owl: heavy attack affordability, Exhaustion application and expiration; no player-style Insight.
- [ ] Deer: offensive healing damages player; self-healing damages Deer unless Withering permits recovery; player healing blocked for applicable phase; nonstacking Withering expires correctly.
- [ ] Spiky Beast: persistent spikes, per-turn absorption allowance, corrupted spike transfer, permanent corruption multiplier, purification including healing at full Sanity; distinguish transferred corruption from removable spikes.
- [ ] Bird: Flight prevents hits and attacks during applicable phase; healing and Greed restrictions, exact 50% boundary, expiration and subsequent legal flight.
- [ ] Rabbit: Leeching Poison stacking, refresh/decay policy as resolved in #39/#41, actual damage and healing, no unintended amplification.
- [ ] Wolf: native and inherited attacks, rarity-based selection, Instability 0/1/2, no recursive copying, correct temporary effect expiration and energy timing.
- [ ] Each of seven minions has 150 maximum Sanity and the corresponding boss deck, AI and card artwork. Exercise all 21 combinations of identity and 25/50/75% Incomplete Corruption. Multiplier fixed per encounter, nonremovable, applied once to damage/healing including periodic effects, not to energy, costs, stacks or durations. Verify player adventure modifiers do not change minion Sanity.
- [ ] Both combatants display current/max Sanity, applicable armor and energy; values update after effects without stale or negative display.
- [ ] All applicable buffs/debuffs show stack/value, duration and useful hover explanation. Check expiry, removal and persistent adventure modifiers. Minion corruption percentage is visible.
- [ ] Enemy hand remains hidden; played energy/combat cards are revealed in order. Effective player card costs and legal phase controls agree with engine.
- [ ] Battle log matches actual outcomes, including prevented damage and lethal results. At 1000×650, panels, cards, tooltips and settings do not obscure required controls.
- [ ] All four classes selectable; initial associated territories Bear/Owl/Rabbit/Deer (Wolf starts Deer). First starting boss victory unlocks all four starting territories. Repeated same-boss wins do not substitute for distinct victories.
- [ ] Defeat all four distinct starting bosses to unlock Spiky Beast and Bird; defeat all six preceding bosses to unlock Wolf. Any class can revisit unlocked territories. Locked territories cannot be entered by stale UI or direct navigation.
- [ ] One territory boss victory equals one completed adventure; Wolf victory also completes story. Minion victory advances only the current path.
- [ ] Branches connect correctly, encounter results advance exactly once, and no node can be skipped by duplicate input.
- [ ] At most two event opportunities per run. Force ordinary/dangerous generation (50/50), ordinary buff/curse (60/40), dangerous buff/curse/death (60/35/5) using deterministic RNG boundary tests; do not infer correctness from a small random sample.
- [ ] Inspect event without rolling outcome; show exact probabilities and effects; decline routes to minion without penalty; revisit does not reroll event; accept commits once.
- [ ] Verify each of four modifier attributes: max Sanity, outgoing damage, healing, armor generation. Ordinary +100%, dangerous +200%, curse -25%. Two dangerous buffs yield 500% base; two curses 50%; ordinary buff plus curse 175%. No incoming damage modifier. Persist across encounters and clear on termination.
- [ ] Encounter starts at current modified maximum Sanity; ordinary combat effects reset between encounters. Zero player Sanity or fatal event ends run; no checkpoint retry/resume. Return to main menu and start fresh.
- [ ] Cancel abandonment preserves all current state; confirm End Adventure clears temporary state and returns menu. Restart Path uses same class/territory/equipped deck with fresh random path, base 100/100, zero armor/energy and no old modifiers.
- [ ] All permanent unlocks, achievement progress, settings and saved/equipped decks survive victory, defeat, fatal event, restart and abandonment. No duplicate result or reward from repeated navigation.
- [ ] Accept legal 40-card decks with 10–30 combat and 10–30 energy, at least four distinct combat cards. Reject 39/41 cards, invalid type counts, insufficient unique combat, locked cards, wrong-class combat and copy limits defined by catalog. Check load, save, equip and reload.
- [ ] Test all 53 achievement definitions and 44 card rewards against #44, including threshold-minus-one, exact threshold and repeat trigger. Six combat and five energy rewards per class; nine adventure achievements. Initially 42 available designs; 86 after all unlocks.
- [ ] Class-specific progress counts only matching class; minions count ordinary encounters, not counterpart boss victories. Test battles do not award real profile progression.
- [ ] Track actual damage excluding armor/overkill, actual healing excluding overheal, actual armor generation, positive poison/Insight gains, resolved packmate copies and successful plays. Verify ambiguous multi-hit/cost definitions against owner resolution rather than inventing rules.
- [ ] Immediate unlock and notification, no automatic insertion into active deck, universal energy usable by all classes, combat restricted to its class. Duplicate awards prevented; profile isolation across all three slots and migration of old profiles.
- [ ] Achievement screen shows correct category, requirement, progress and reward. Test all unlocks with fixtures rather than requiring 20 manual runs; record balance observations separately. Twenty completed runs is a tuning target, not a guaranteed result.
- [ ] Music and SFX sliders independent 0–100, defaults 35/50; mute immediate even during fades, unmute restores selected volume, slider changes while muted do not play sound. Brightness 50–150 default 100; changes visible and persistent without changing mechanics.
- [ ] Reload and profile switching preserve global settings; invalid stored settings fall back safely. Restore Defaults changes settings only. Back/Escape and cancel preserve gameplay; overlay prevents card actions and phase advancement.
- [ ] Verify restart/end controls from path and combat, including pending animations/enemy actions; no stale callback mutates new run.
- [ ] Verify all ten tracks: three existing and seven boss tracks. Correct boss routing, path/minion adventure music, settings preserves track, menu restores menu track. No overlap, repeated frame restarts, missing-file crash or audible loop defect. Verify volume/mute during transitions.
- [ ] Audit all 116 current boss card designs against #47 inventory, including case-sensitive asset paths, correct names/costs/rarity/effect text, no placeholder or missing image. Minions reuse boss artwork. Check normal and hover views at actual game size. Confirm actual catalog count at release.
- [ ] Test exact pushed commit on https://chaoaj.github.io/fa26_cs345_team03/ after deployment; confirm build identity rather than assuming deployment is current.
- [ ] Fresh browser load, existing profile load, deck builder, class selection, territory entry, minion/boss combat, results, settings and return navigation work without uncaught console errors or missing required assets.
- [ ] Record style-check command/results and remaining violations; coordinate fixes with owners.
- [ ] Final report includes commit SHA, test matrix and counts, coverage evidence, defect links and unresolved/blocked cases, browser/deployment evidence, and demo readiness. No P0 unresolved; disclose any remaining P1 or unmet acceptance criteria to team before review.

**Tasks:**

| Task | Estimate (hours) | Assigned to |
|---|---:|---|
| Four class playthroughs | 8 | Jacob |
| Deck and loading validation | 2 | Jacob |
| Bug coordination | 4 | Jacob |
| Deployment verification | 1 | Jacob |
| **Total** | **15** | |

## 6. Integration and release

Coordinate combat and AI contracts first, then pathing, results, rewards and settings; integrate artwork and music in parallel. QA runs baseline, incremental and final regression tests. Measure at least 90% non-GUI coverage, fix relevant style errors, record unresolved defects and demonstrate the exact pushed commit. No scope changes after sprint start. Initial burn-up baseline: 105 total points, zero completed at verified Todo snapshot. Count completed issues only.

## 7. Separate polish buffer (not Sprint 5 scope)

Entrance shuffle 4h; path storytelling 6h; deferred loading issue #38 3h; balance 10h; tutorial 3h; cosmetic regression 7h. Total 33h. These are separate proposed follow-up estimates, not additional committed Sprint 5 points or hours.
