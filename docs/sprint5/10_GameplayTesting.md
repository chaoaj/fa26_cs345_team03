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
