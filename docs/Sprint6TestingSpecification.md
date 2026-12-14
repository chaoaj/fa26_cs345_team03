# Whimsy & Woe — Sprint 6 Testing Specification

**Dates:** December 12–18, 2026

## Testing Responsibilities

| Developer | Responsibility |
|---|---|
| Mike | Wolf, artwork, achievements and progression |
| Renco | Bear and combat validation |
| Julian | Owl and settings regression |
| Sammy | Rabbit |
| Jacob | Independent QA and release verification |

---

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


---

## Sprint 6 - Wolf Gameplay Testing

**Owner:** MikeKJMU
**Assigned class:** Wolf
**Story points:** 8
**Estimated hours:** 8

## Objective

Complete a natural playthrough of Whimsy & Woe using
the Wolf class. Identify, document and resolve gameplay,
combat, progression and balancing issues before the
final presentation.

## Starting Requirements

- Create a fresh disposable profile.
- Use only the assigned class throughout progression.
- Construct a legal 40-card starting deck.
- Include 10-30 combat and 10-30 energy cards.
- Include at least four unique combat cards.
- Begin with starting cards only.
- Earn additional cards naturally through achievements.
- Do not bypass territory or card unlock requirements
  during the normal playthrough.

## Territory and Boss Progression

- [ ] Defeat Corrupted Bear.
- [ ] Defeat Corrupted Owl.
- [ ] Defeat Corrupted Rabbit.
- [ ] Defeat Corrupted Deer.
- [ ] Defeat Corrupted Spiky Beast.
- [ ] Defeat Corrupted Bird.
- [ ] Defeat Corrupted Wolf.
- [ ] Verify final story completion.

Follow normal territory unlock requirements.
Record failed attempts as well as successful attempts.

## Minion Testing

- [ ] Bear minion.
- [ ] Owl minion.
- [ ] Rabbit minion.
- [ ] Deer minion.
- [ ] Spiky Beast minion.
- [ ] Bird minion.
- [ ] Wolf minion.
- [ ] Evaluate 25%, 50% and 75% corruption levels.
- [ ] Verify minion damage, healing and unique mechanics.

## Class-Specific Combat Testing

- [ ] Verify Packmate chance accumulation.
- [ ] Test 0%, 100%, 200% and 250% Packmate chance.
- [ ] Verify guaranteed copies and probabilistic remainder.
- [ ] Verify copied damage, healing and armor generation.
- [ ] Verify copied buffs and debuffs.
- [ ] Verify energy timing and affordability.
- [ ] Verify copied abilities cannot recursively replicate.
- [ ] Verify Packmate chance resets correctly.
- [ ] Verify actual copies count toward achievements.
- [ ] Evaluate Call of the Pack unlock accessibility.

## General Combat Validation

- [ ] Verify initial decks and seven-card hands.
- [ ] Verify energy generation and consumption.
- [ ] Verify legal and illegal card plays.
- [ ] Verify card retention, discarding and reshuffling.
- [ ] Verify damage, armor and healing calculations.
- [ ] Verify buffs, debuffs and effect expiration.
- [ ] Verify enemy AI and turn progression.
- [ ] Verify combat animations and status tooltips.
- [ ] Verify victory and defeat handling.
- [ ] Verify adventure buffs and curses.
- [ ] Verify restart and abandonment behavior.

## Gameplay Balancing

- [ ] Evaluate starting deck viability.
- [ ] Evaluate energy availability and card costs.
- [ ] Evaluate damage output and survivability.
- [ ] Identify excessively strong or weak cards.
- [ ] Identify excessively difficult or easy encounters.
- [ ] Evaluate combat duration and repetitive gameplay.
- [ ] Test naturally unlocked cards.
- [ ] Evaluate achievement difficulty and progression.
- [ ] Coordinate balance changes with other developers.
- [ ] Retest affected encounters after changes.

Do not independently change shared boss statistics or
global combat rules without coordinating with the team.

## Testing Evidence

For each encounter, record:

- Boss or minion identity.
- Equipped deck composition.
- Victory or defeat.
- Number of turns.
- Remaining player and enemy Sanity.
- Active adventure modifiers.
- Bugs or balancing concerns.
- Relevant screenshots or console errors.
- Tested commit SHA.

Use deterministic test fixtures for rare mechanics
when natural gameplay cannot reliably reproduce them.
Do not count fixture victories as natural progression.

## Work Breakdown

| Task | Hours |
| --- | ---: |
| Starting deck and initial testing | 1 |
| Starting territory progression | 2 |
| Advanced and final territory progression | 2 |
| Class-specific mechanics and balancing | 1 |
| Bug fixes and regression testing | 1.5 |
| Documentation and final verification | 0.5 |
| Total | 8 |

## Definition of Done

- [ ] All seven bosses defeated through normal progression.
- [ ] All seven minion types tested.
- [ ] Class-specific mechanics verified.
- [ ] Gameplay and balancing concerns documented.
- [ ] Identified defects fixed or assigned to their owner.
- [ ] Relevant fixes tested, committed and pushed.
- [ ] Testing results shared with Jacob for issue #48.
- [ ] Any incomplete or blocked criteria explicitly reported.

## Related Issues

#39, #40, #41, #42, #43, #44, #48, #50



---

## Sprint 6 - Bear Gameplay Testing

**Owner:** Renco-1034
**Assigned class:** Bear
**Story points:** 8
**Estimated hours:** 8

## Objective

Complete a natural playthrough of Whimsy & Woe using
the Bear class. Identify, document and resolve gameplay,
combat, progression and balancing issues before the
final presentation.

## Starting Requirements

- Create a fresh disposable profile.
- Use only the assigned class throughout progression.
- Construct a legal 40-card starting deck.
- Include 10-30 combat and 10-30 energy cards.
- Include at least four unique combat cards.
- Begin with starting cards only.
- Earn additional cards naturally through achievements.
- Do not bypass territory or card unlock requirements
  during the normal playthrough.

## Territory and Boss Progression

- [ ] Defeat Corrupted Bear.
- [ ] Defeat Corrupted Owl.
- [ ] Defeat Corrupted Rabbit.
- [ ] Defeat Corrupted Deer.
- [ ] Defeat Corrupted Spiky Beast.
- [ ] Defeat Corrupted Bird.
- [ ] Defeat Corrupted Wolf.
- [ ] Verify final story completion.

Follow normal territory unlock requirements.
Record failed attempts as well as successful attempts.

## Minion Testing

- [ ] Bear minion.
- [ ] Owl minion.
- [ ] Rabbit minion.
- [ ] Deer minion.
- [ ] Spiky Beast minion.
- [ ] Bird minion.
- [ ] Wolf minion.
- [ ] Evaluate 25%, 50% and 75% corruption levels.
- [ ] Verify minion damage, healing and unique mechanics.

## Class-Specific Combat Testing

- [ ] Verify one-energy combat card costs.
- [ ] Verify permanent armor within encounters.
- [ ] Verify Bleed application, damage and decrement.
- [ ] Verify healing and damage mitigation.
- [ ] Verify Primal Fury consumption.
- [ ] Verify Winter Slumber phase termination.
- [ ] Verify Counter Claw triggers.
- [ ] Verify Crushing Claws Bleed consumption.
- [ ] Evaluate defensive and offensive deck strategies.
- [ ] Evaluate armor and Bleed achievement progression.

## General Combat Validation

- [ ] Verify initial decks and seven-card hands.
- [ ] Verify energy generation and consumption.
- [ ] Verify legal and illegal card plays.
- [ ] Verify card retention, discarding and reshuffling.
- [ ] Verify damage, armor and healing calculations.
- [ ] Verify buffs, debuffs and effect expiration.
- [ ] Verify enemy AI and turn progression.
- [ ] Verify combat animations and status tooltips.
- [ ] Verify victory and defeat handling.
- [ ] Verify adventure buffs and curses.
- [ ] Verify restart and abandonment behavior.

## Gameplay Balancing

- [ ] Evaluate starting deck viability.
- [ ] Evaluate energy availability and card costs.
- [ ] Evaluate damage output and survivability.
- [ ] Identify excessively strong or weak cards.
- [ ] Identify excessively difficult or easy encounters.
- [ ] Evaluate combat duration and repetitive gameplay.
- [ ] Test naturally unlocked cards.
- [ ] Evaluate achievement difficulty and progression.
- [ ] Coordinate balance changes with other developers.
- [ ] Retest affected encounters after changes.

Do not independently change shared boss statistics or
global combat rules without coordinating with the team.

## Testing Evidence

For each encounter, record:

- Boss or minion identity.
- Equipped deck composition.
- Victory or defeat.
- Number of turns.
- Remaining player and enemy Sanity.
- Active adventure modifiers.
- Bugs or balancing concerns.
- Relevant screenshots or console errors.
- Tested commit SHA.

Use deterministic test fixtures for rare mechanics
when natural gameplay cannot reliably reproduce them.
Do not count fixture victories as natural progression.

## Work Breakdown

| Task | Hours |
| --- | ---: |
| Starting deck and initial testing | 1 |
| Starting territory progression | 2 |
| Advanced and final territory progression | 2 |
| Class-specific mechanics and balancing | 1 |
| Bug fixes and regression testing | 1.5 |
| Documentation and final verification | 0.5 |
| Total | 8 |

## Definition of Done

- [ ] All seven bosses defeated through normal progression.
- [ ] All seven minion types tested.
- [ ] Class-specific mechanics verified.
- [ ] Gameplay and balancing concerns documented.
- [ ] Identified defects fixed or assigned to their owner.
- [ ] Relevant fixes tested, committed and pushed.
- [ ] Testing results shared with Jacob for issue #48.
- [ ] Any incomplete or blocked criteria explicitly reported.

## Related Issues

#39, #40, #41, #42, #43, #44, #48, #50



---

## Sprint 6 - Owl Gameplay Testing

**Owner:** JuJulaw
**Assigned class:** Owl
**Story points:** 8
**Estimated hours:** 8

## Objective

Complete a natural playthrough of Whimsy & Woe using
the Owl class. Identify, document and resolve gameplay,
combat, progression and balancing issues before the
final presentation.

## Starting Requirements

- Create a fresh disposable profile.
- Use only the assigned class throughout progression.
- Construct a legal 40-card starting deck.
- Include 10-30 combat and 10-30 energy cards.
- Include at least four unique combat cards.
- Begin with starting cards only.
- Earn additional cards naturally through achievements.
- Do not bypass territory or card unlock requirements
  during the normal playthrough.

## Territory and Boss Progression

- [ ] Defeat Corrupted Bear.
- [ ] Defeat Corrupted Owl.
- [ ] Defeat Corrupted Rabbit.
- [ ] Defeat Corrupted Deer.
- [ ] Defeat Corrupted Spiky Beast.
- [ ] Defeat Corrupted Bird.
- [ ] Defeat Corrupted Wolf.
- [ ] Verify final story completion.

Follow normal territory unlock requirements.
Record failed attempts as well as successful attempts.

## Minion Testing

- [ ] Bear minion.
- [ ] Owl minion.
- [ ] Rabbit minion.
- [ ] Deer minion.
- [ ] Spiky Beast minion.
- [ ] Bird minion.
- [ ] Wolf minion.
- [ ] Evaluate 25%, 50% and 75% corruption levels.
- [ ] Verify minion damage, healing and unique mechanics.

## Class-Specific Combat Testing

- [ ] Verify Insight accumulation and persistence.
- [ ] Verify two-cost attacks do not consume Insight.
- [ ] Verify three-cost attack eligibility.
- [ ] Verify four-plus-cost attack eligibility.
- [ ] Test 99%, 100% and 101% Insight boundaries.
- [ ] Verify Perfect Foresight preservation.
- [ ] Verify high-cost card affordability.
- [ ] Evaluate setup turns versus burst damage.
- [ ] Evaluate energy starvation and survivability.
- [ ] Verify Insight-related achievement progression.

## General Combat Validation

- [ ] Verify initial decks and seven-card hands.
- [ ] Verify energy generation and consumption.
- [ ] Verify legal and illegal card plays.
- [ ] Verify card retention, discarding and reshuffling.
- [ ] Verify damage, armor and healing calculations.
- [ ] Verify buffs, debuffs and effect expiration.
- [ ] Verify enemy AI and turn progression.
- [ ] Verify combat animations and status tooltips.
- [ ] Verify victory and defeat handling.
- [ ] Verify adventure buffs and curses.
- [ ] Verify restart and abandonment behavior.

## Gameplay Balancing

- [ ] Evaluate starting deck viability.
- [ ] Evaluate energy availability and card costs.
- [ ] Evaluate damage output and survivability.
- [ ] Identify excessively strong or weak cards.
- [ ] Identify excessively difficult or easy encounters.
- [ ] Evaluate combat duration and repetitive gameplay.
- [ ] Test naturally unlocked cards.
- [ ] Evaluate achievement difficulty and progression.
- [ ] Coordinate balance changes with other developers.
- [ ] Retest affected encounters after changes.

Do not independently change shared boss statistics or
global combat rules without coordinating with the team.

## Testing Evidence

For each encounter, record:

- Boss or minion identity.
- Equipped deck composition.
- Victory or defeat.
- Number of turns.
- Remaining player and enemy Sanity.
- Active adventure modifiers.
- Bugs or balancing concerns.
- Relevant screenshots or console errors.
- Tested commit SHA.

Use deterministic test fixtures for rare mechanics
when natural gameplay cannot reliably reproduce them.
Do not count fixture victories as natural progression.

## Work Breakdown

| Task | Hours |
| --- | ---: |
| Starting deck and initial testing | 1 |
| Starting territory progression | 2 |
| Advanced and final territory progression | 2 |
| Class-specific mechanics and balancing | 1 |
| Bug fixes and regression testing | 1.5 |
| Documentation and final verification | 0.5 |
| Total | 8 |

## Definition of Done

- [ ] All seven bosses defeated through normal progression.
- [ ] All seven minion types tested.
- [ ] Class-specific mechanics verified.
- [ ] Gameplay and balancing concerns documented.
- [ ] Identified defects fixed or assigned to their owner.
- [ ] Relevant fixes tested, committed and pushed.
- [ ] Testing results shared with Jacob for issue #48.
- [ ] Any incomplete or blocked criteria explicitly reported.

## Related Issues

#39, #40, #41, #42, #43, #44, #48, #50



---

## Sprint 6 - Rabbit Gameplay Testing

**Owner:** Sammy527
**Assigned class:** Rabbit
**Story points:** 8
**Estimated hours:** 8

## Objective

Complete a natural playthrough of Whimsy & Woe using
the Rabbit class. Identify, document and resolve gameplay,
combat, progression and balancing issues before the
final presentation.

## Starting Requirements

- Create a fresh disposable profile.
- Use only the assigned class throughout progression.
- Construct a legal 40-card starting deck.
- Include 10-30 combat and 10-30 energy cards.
- Include at least four unique combat cards.
- Begin with starting cards only.
- Earn additional cards naturally through achievements.
- Do not bypass territory or card unlock requirements
  during the normal playthrough.

## Territory and Boss Progression

- [ ] Defeat Corrupted Bear.
- [ ] Defeat Corrupted Owl.
- [ ] Defeat Corrupted Rabbit.
- [ ] Defeat Corrupted Deer.
- [ ] Defeat Corrupted Spiky Beast.
- [ ] Defeat Corrupted Bird.
- [ ] Defeat Corrupted Wolf.
- [ ] Verify final story completion.

Follow normal territory unlock requirements.
Record failed attempts as well as successful attempts.

## Minion Testing

- [ ] Bear minion.
- [ ] Owl minion.
- [ ] Rabbit minion.
- [ ] Deer minion.
- [ ] Spiky Beast minion.
- [ ] Bird minion.
- [ ] Wolf minion.
- [ ] Evaluate 25%, 50% and 75% corruption levels.
- [ ] Verify minion damage, healing and unique mechanics.

## Class-Specific Combat Testing

- [ ] Verify Combo accumulation on legal plays.
- [ ] Verify Combo resets at round end.
- [ ] Verify effective costs never become negative.
- [ ] Verify zero-cost combat and Overcharge behavior.
- [ ] Verify multi-hit attack calculations.
- [ ] Verify Poison stacking, refresh and expiration.
- [ ] Verify Blood Remedy healing.
- [ ] Verify failed plays do not increase Combo.
- [ ] Evaluate long card sequences and burst damage.
- [ ] Verify Combo and Poison achievement progression.

## General Combat Validation

- [ ] Verify initial decks and seven-card hands.
- [ ] Verify energy generation and consumption.
- [ ] Verify legal and illegal card plays.
- [ ] Verify card retention, discarding and reshuffling.
- [ ] Verify damage, armor and healing calculations.
- [ ] Verify buffs, debuffs and effect expiration.
- [ ] Verify enemy AI and turn progression.
- [ ] Verify combat animations and status tooltips.
- [ ] Verify victory and defeat handling.
- [ ] Verify adventure buffs and curses.
- [ ] Verify restart and abandonment behavior.

## Gameplay Balancing

- [ ] Evaluate starting deck viability.
- [ ] Evaluate energy availability and card costs.
- [ ] Evaluate damage output and survivability.
- [ ] Identify excessively strong or weak cards.
- [ ] Identify excessively difficult or easy encounters.
- [ ] Evaluate combat duration and repetitive gameplay.
- [ ] Test naturally unlocked cards.
- [ ] Evaluate achievement difficulty and progression.
- [ ] Coordinate balance changes with other developers.
- [ ] Retest affected encounters after changes.

Do not independently change shared boss statistics or
global combat rules without coordinating with the team.

## Testing Evidence

For each encounter, record:

- Boss or minion identity.
- Equipped deck composition.
- Victory or defeat.
- Number of turns.
- Remaining player and enemy Sanity.
- Active adventure modifiers.
- Bugs or balancing concerns.
- Relevant screenshots or console errors.
- Tested commit SHA.

Use deterministic test fixtures for rare mechanics
when natural gameplay cannot reliably reproduce them.
Do not count fixture victories as natural progression.

## Work Breakdown

| Task | Hours |
| --- | ---: |
| Starting deck and initial testing | 1 |
| Starting territory progression | 2 |
| Advanced and final territory progression | 2 |
| Class-specific mechanics and balancing | 1 |
| Bug fixes and regression testing | 1.5 |
| Documentation and final verification | 0.5 |
| Total | 8 |

## Definition of Done

- [ ] All seven bosses defeated through normal progression.
- [ ] All seven minion types tested.
- [ ] Class-specific mechanics verified.
- [ ] Gameplay and balancing concerns documented.
- [ ] Identified defects fixed or assigned to their owner.
- [ ] Relevant fixes tested, committed and pushed.
- [ ] Testing results shared with Jacob for issue #48.
- [ ] Any incomplete or blocked criteria explicitly reported.

## Related Issues

#39, #40, #41, #42, #43, #44, #48, #50



---

## Sprint 6 - Final Artwork and Visual Polish

**Owner:** MikeKJMU
**Story points:** 5
**Estimated hours:** 5

## Objective

Finalize the visual presentation of Whimsy & Woe
before the final demonstration. Correct remaining
artwork, card scaling, readability and visual
consistency issues without introducing new mechanics.

## Artwork Requirements

- [ ] Audit existing player combat card artwork.
- [ ] Audit universal energy card artwork.
- [ ] Audit all seven boss card collections.
- [ ] Replace unfinished or inconsistent artwork.
- [ ] Verify all seven minion illustrations.
- [ ] Verify all seven territory backgrounds.
- [ ] Correct visual inconsistencies between classes.
- [ ] Verify card illustrations match their abilities.
- [ ] Preserve consistent rarity styling.
- [ ] Verify card names, costs and descriptions
      against current implemented mechanics.

## Card Scaling and Readability

- [ ] Standardize card proportions across classes.
- [ ] Preserve original image aspect ratios.
- [ ] Correct stretched or distorted cards.
- [ ] Verify player hand card scaling.
- [ ] Verify enemy card reveal scaling.
- [ ] Verify hover previews.
- [ ] Verify deck builder card scaling.
- [ ] Verify locked card overlays.
- [ ] Ensure card text and energy costs remain readable.
- [ ] Prevent cards from obscuring combat controls.
- [ ] Verify rendering within the 1000x650 canvas.

## Integration and Regression Testing

- [ ] Verify all image references are valid.
- [ ] Verify case-sensitive asset paths.
- [ ] Verify artwork for inherited Wolf abilities.
- [ ] Verify minions reuse correct boss card artwork.
- [ ] Verify brightness settings preserve readability.
- [ ] Verify no artwork-related console errors.
- [ ] Verify local and deployed game versions.

Do not change card IDs, costs, rarity or mechanics
solely to accommodate artwork. Coordinate any
balance-related description changes with the
appropriate class owner.

## Work Breakdown

| Task | Hours |
| --- | ---: |
| Artwork audit | 0.5 |
| Finish and replace artwork | 2 |
| Card scaling and rendering corrections | 1.5 |
| Integration and visual regression testing | 1 |
| Total | 5 |

## Definition of Done

- [ ] Remaining artwork defects corrected.
- [ ] Cards render consistently across game screens.
- [ ] No missing required artwork.
- [ ] Changes tested, committed and pushed.
- [ ] Deployed version verified.
- [ ] Remaining limitations documented.

## Related Issues

#22, #23, #30, #31, #40, #47, #48


---

## Sprint 6 - Achievement and Progression Validation

**Owner:** MikeKJMU
**Story Points:** 3
**Estimated Hours:** 3

## Objective

Verify achievements, card rewards, territory unlocks,
and permanent profile progression during actual gameplay.

## Achievement Validation

- [ ] Verify all 53 achievement definitions.
- [ ] Verify all 44 card rewards.
- [ ] Verify nine adventure achievements.
- [ ] Verify eleven achievements per playable class.
- [ ] Test achievement thresholds and duplicate prevention.
- [ ] Verify achievement notifications and progress counters.
- [ ] Verify class-specific achievement attribution.

## Card Unlock Validation

- [ ] Verify six combat rewards per class.
- [ ] Verify five energy rewards per class.
- [ ] Verify locked and unlocked deck restrictions.
- [ ] Verify universal energy card availability.
- [ ] Verify equipped decks are not automatically modified.

## Territory Progression

- [ ] Verify class-specific starting territories.
- [ ] Verify first victory unlocks starting territories.
- [ ] Verify four distinct starting boss victories
      unlock Bird and Spiky Beast.
- [ ] Verify six distinct boss victories unlock Wolf.
- [ ] Verify repeated victories cannot bypass gates.
- [ ] Verify final story completion.

## Permanent Profile Persistence

- [ ] Verify progression survives browser reload.
- [ ] Verify isolation between all three profile slots.
- [ ] Verify rewards survive victory and defeat.
- [ ] Verify rewards survive fatal adventure events.
- [ ] Verify rewards survive Restart Path and End Adventure.
- [ ] Verify abandoned runs do not award completion.
- [ ] Verify test encounters cannot award real rewards.
- [ ] Verify saved and equipped decks remain intact.

## Testing

- [ ] Run existing automated achievement tests.
- [ ] Add regression tests for discovered defects.
- [ ] Collect observations from all four class owners.
- [ ] Evaluate achievement difficulty and reward pacing.

## Work Breakdown

| Task | Hours |
| --- | ---: |
| Achievement and reward validation | 1 |
| Territory and persistence testing | 1 |
| Bug fixes and regression verification | 1 |
| Total | 3 |

## Definition of Done

- [ ] Achievement and reward tests pass.
- [ ] Territory progression verified.
- [ ] Permanent rewards persist correctly.
- [ ] Identified defects fixed or documented.
- [ ] Changes tested, committed and pushed.
- [ ] Results shared with Jacob for issue #48.

## Related Issues

#42, #43, #44, #45, #48, #50, #51, #52, #53, #54



---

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

