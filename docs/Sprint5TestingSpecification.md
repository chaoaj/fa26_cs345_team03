# Whimsy & Woe — Sprint 5 Testing Specification

December 7–11, 2026 | Team fa26_cs345_team03 | Baseline 9fce30c

## Purpose and ownership
This reference consolidates the published acceptance tests without adding sprint scope. The individual issue specifications remain authoritative. Each feature owner implements and tests their own feature; Jacob coordinates integration, regression and release evidence under #48. All checkboxes below are planned tests, not recorded passes.

## Execution and reporting
Run baseline tests, targeted feature tests before merging, integration tests after merging, and final regression against the exact pushed demo commit. Use deterministic fixtures for rare outcomes, boundary values and RNG. Record actual coverage of non-GUI code (at least 90% required), coverage metric, included files, exclusions, tool/version and command. The tool and precise metric remain to be agreed; do not equate passing tests with coverage. Run style checks and fix or document remaining errors.

For each case record issue, case ID, commit, environment, fixture, expected result, actual result, pass/fail/blocked/not run, evidence and defect link. Use disposable profiles. Do not claim a pass without evidence. Report unresolved mechanics to the feature owner before defining an expected result; do not silently resolve design ambiguities.

## Integration order (recommended)
Combat lifecycle and AI → path and result handoff → achievements and persistence → settings and audio/artwork → full regression. Owners can work in parallel using agreed interfaces and fixtures. This order is guidance, not a new deadline or scope change.

## QA master checklist (#48)
Source: [10_GameplayTesting.md](sprint5/10_GameplayTesting.md). The following is the published QA specification.

# Complete Gameplay Testing, Regression Validation, and Release Verification

**Owner:** JacobFialkowski | **Sprint:** 5 (December 7–11, 2026) | **Story points:** 5 | **Estimate:** 15 hours

## Objective
Validate the integrated Whimsy & Woe game against issues #39–#47. Each feature owner writes tests and fixes defects in their own system; Jacob coordinates independent integration testing, reproduces defects, verifies fixes, and records release evidence. This is not a request for Jacob to implement all nine features.

## Test environment and evidence
Record commit SHA, browser/OS, local or deployed URL, profile, class, equipped deck, territory, encounter and RNG seed or fixture where available. Use disposable profiles, not another player's saved data. Run baseline tests before integration, targeted tests as features merge, and a final regression against the exact pushed demo commit. The source includes `dev/combat/combat_testing.html` and `dev/combat/boss_testing/`; use existing harnesses where appropriate and extend them with deterministic fixtures. Test the normal game entry point as well, not just isolated combat. Record pass/fail/blocked/not run for every case; never report a blocked case as passed.

## Combat lifecycle (#39)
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

## Playable classes
Perform one complete territory playthrough with each class, using legal equipped decks. Supplement with deterministic fixtures for locked cards and rare situations; a failed attempt is useful evidence but does not replace a completed playthrough. Exercise all 60 combat designs and 26 universal energy designs through owner tests or targeted integration tests.

- [ ] Bear: one-energy combat, permanent armor, bleed tick/decrement, healing, Primal Fury consumption, Winter Slumber phase termination, Counter Claw trigger, Crushing Claws bleed consumption. Check locked cards become usable only after their reward.
- [ ] Owl: Insight accumulates and persists; two-cost attacks do not consume it; three-cost attacks use it only at eligible thresholds; four-plus-cost attacks use it at any percentage. Test exactly 100%, above 100%, and Perfect Foresight preservation.
- [ ] Rabbit: combo increments on legal plays, resets at round end, effective costs never negative; zero-cost and overcharge behavior, multi-hit attacks, poison refresh/expiration, Blood Remedy healing. Check no double counting from multi-hit or replicated effects.
- [ ] Wolf: packmate chance at 0%, 100%, 200%, 250% (deterministic remainder); energy timing, copied effects, nonrecursive replication, round reset. Check actual resolved copies rather than attempted copies.

## Enemy AI and minions (#41)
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

## Combat interface (#40)
- [ ] Both combatants display current/max Sanity, applicable armor and energy; values update after effects without stale or negative display.
- [ ] All applicable buffs/debuffs show stack/value, duration and useful hover explanation. Check expiry, removal and persistent adventure modifiers. Minion corruption percentage is visible.
- [ ] Enemy hand remains hidden; played energy/combat cards are revealed in order. Effective player card costs and legal phase controls agree with engine.
- [ ] Battle log matches actual outcomes, including prevented damage and lethal results. At 1000×650, panels, cards, tooltips and settings do not obscure required controls.

## Adventure pathing and outcomes (#42–#43)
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

## Deck builder, profiles and achievements (#44)
- [ ] Accept legal 40-card decks with 10–30 combat and 10–30 energy, at least four distinct combat cards. Reject 39/41 cards, invalid type counts, insufficient unique combat, locked cards, wrong-class combat and copy limits defined by catalog. Check load, save, equip and reload.
- [ ] Test all 53 achievement definitions and 44 card rewards against #44, including threshold-minus-one, exact threshold and repeat trigger. Six combat and five energy rewards per class; nine adventure achievements. Initially 42 available designs; 86 after all unlocks.
- [ ] Class-specific progress counts only matching class; minions count ordinary encounters, not counterpart boss victories. Test battles do not award real profile progression.
- [ ] Track actual damage excluding armor/overkill, actual healing excluding overheal, actual armor generation, positive poison/Insight gains, resolved packmate copies and successful plays. Verify ambiguous multi-hit/cost definitions against owner resolution rather than inventing rules.
- [ ] Immediate unlock and notification, no automatic insertion into active deck, universal energy usable by all classes, combat restricted to its class. Duplicate awards prevented; profile isolation across all three slots and migration of old profiles.
- [ ] Achievement screen shows correct category, requirement, progress and reward. Test all unlocks with fixtures rather than requiring 20 manual runs; record balance observations separately. Twenty completed runs is a tuning target, not a guaranteed result.

## Settings, audio and artwork (#45–#47)
- [ ] Music and SFX sliders independent 0–100, defaults 35/50; mute immediate even during fades, unmute restores selected volume, slider changes while muted do not play sound. Brightness 50–150 default 100; changes visible and persistent without changing mechanics.
- [ ] Reload and profile switching preserve global settings; invalid stored settings fall back safely. Restore Defaults changes settings only. Back/Escape and cancel preserve gameplay; overlay prevents card actions and phase advancement.
- [ ] Verify restart/end controls from path and combat, including pending animations/enemy actions; no stale callback mutates new run.
- [ ] Verify all ten tracks: three existing and seven boss tracks. Correct boss routing, path/minion adventure music, settings preserves track, menu restores menu track. No overlap, repeated frame restarts, missing-file crash or audible loop defect. Verify volume/mute during transitions.
- [ ] Audit all 116 current boss card designs against #47 inventory, including case-sensitive asset paths, correct names/costs/rarity/effect text, no placeholder or missing image. Minions reuse boss artwork. Check normal and hover views at actual game size. Confirm actual catalog count at release.

## Coverage and defect workflow
Measure at least 90% non-GUI code coverage using an agreed reproducible coverage runner. Record command, tool/version, commit, metric and denominator, per-file report, and exclusions with rationale. Passing tests alone do not demonstrate coverage. Include combat arithmetic, deck legality, AI, status lifecycle, event selection, progression, persistence and settings logic; do not exclude logic simply because it resides in a rendering file. Agree metric and harness with team early; if unavailable, report coverage as unverified and escalate. No coverage claim is made by this specification.

Severity: P0 crash/data loss/infinite loop/impossible progression/duplicate rewards (release blocker); P1 major gameplay or persistence defect; P2 quality/readability issue; P3 cosmetic. Assign to feature owner, link original issue and acceptance criterion, record reproduction and expected/actual results, attach screenshots/logs as appropriate, retest fix and adjacent behavior. Do not silently change sprint scope; coordinate any unresolved defect with team.

Bug report template:
```
Title / severity / owner / related issue and criterion:
Commit / browser / OS / local or deployed:
Profile / class / territory / encounter / deck / RNG fixture:
Preconditions:
Steps to reproduce:
Expected:
Actual:
Frequency and evidence:
Fix commit and regression result:
```

## Final release verification
- [ ] Test exact pushed commit on https://chaoaj.github.io/fa26_cs345_team03/ after deployment; confirm build identity rather than assuming deployment is current.
- [ ] Fresh browser load, existing profile load, deck builder, class selection, territory entry, minion/boss combat, results, settings and return navigation work without uncaught console errors or missing required assets.
- [ ] Record style-check command/results and remaining violations; coordinate fixes with owners.
- [ ] Final report includes commit SHA, test matrix and counts, coverage evidence, defect links and unresolved/blocked cases, browser/deployment evidence, and demo readiness. No P0 unresolved; disclose any remaining P1 or unmet acceptance criteria to team before review.

## Work breakdown
| Task | Hours |
|---|---:|
| Four class playthroughs and targeted gameplay validation | 8 |
| Deck restrictions and loading validation | 2 |
| Bug coordination and regression testing | 4 |
| Final deployed version verification | 1 |
| Total | 15 |

## Definition of done
Four class playthroughs documented; all feature acceptance criteria traced to evidence; deterministic owner tests reviewed; defects assigned and fixes independently retested; coverage and style results recorded; final deployed commit verified. The 15-hour estimate assumes feature owners supply unit tests and fixtures; escalate blocked integration or insufficient coverage promptly rather than claiming unexecuted tests passed.


# Feature acceptance checklists


## Issue #39 — CombatSystem

Source: [01_CombatSystem.md](sprint5/01_CombatSystem.md) · [GitHub issue](https://github.com/chaoaj/fa26_cs345_team03/issues/39)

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

## Issue #40 — CombatInterface

Source: [02_CombatInterface.md](sprint5/02_CombatInterface.md) · [GitHub issue](https://github.com/chaoaj/fa26_cs345_team03/issues/40)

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

## Issue #41 — EnemyAI

Source: [03_EnemyAI.md](sprint5/03_EnemyAI.md) · [GitHub issue](https://github.com/chaoaj/fa26_cs345_team03/issues/41)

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

## Issue #42 — AdventurePathing

Source: [04_AdventurePathing.md](sprint5/04_AdventurePathing.md) · [GitHub issue](https://github.com/chaoaj/fa26_cs345_team03/issues/42)

Use deterministic fixtures and automated assertions for non-GUI logic. Record manual checks for rendering/navigation. Tests below are minimum scenarios, not a replacement for coverage measurement.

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

## Issue #43 — AdventureCompletion

Source: [05_AdventureCompletion.md](sprint5/05_AdventureCompletion.md) · [GitHub issue](https://github.com/chaoaj/fa26_cs345_team03/issues/43)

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

## Issue #44 — Achievements

Source: [06_Achievements.md](sprint5/06_Achievements.md) · [GitHub issue](https://github.com/chaoaj/fa26_cs345_team03/issues/44)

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

## Issue #45 — Settings

Source: [07_Settings.md](sprint5/07_Settings.md) · [GitHub issue](https://github.com/chaoaj/fa26_cs345_team03/issues/45)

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

## Issue #46 — BossSoundtracks

Source: [08_BossSoundtracks.md](sprint5/08_BossSoundtracks.md) · [GitHub issue](https://github.com/chaoaj/fa26_cs345_team03/issues/46)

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

Use deterministic automated tests for track routing, same-track requests, transition state, preference handling and failure paths where practical. Manual listening is required for subjective musical quality. Record test results and coordinate coverage reporting with Jacob's QA issue; passing manual listening checks alone is not evidence of non-GUI code coverage.

## Issue #47 — BossCardArtwork

Source: [09_BossCardArtwork.md](sprint5/09_BossCardArtwork.md) · [GitHub issue](https://github.com/chaoaj/fa26_cs345_team03/issues/47)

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

## Release evidence checklist
- [ ] All planned tasks and acceptance criteria evaluated; incomplete work reported accurately.
- [ ] Non-GUI coverage report and style-check results attached or linked.
- [ ] Final code committed and pushed; production URL refreshed and verified against demo commit.
- [ ] Full commit SHA and GitHub commit link recorded in Sprint 5 retrospective.
- [ ] Demo owner and tested production URL recorded.

Production: https://chaoaj.github.io/fa26_cs345_team03/

No test results are asserted by this planning document.
