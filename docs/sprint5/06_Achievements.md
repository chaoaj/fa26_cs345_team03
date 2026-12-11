# Implement Achievements, Card Unlocks, and Permanent Profile Progression

**Sprint:** 5 | **Owner:** Mike (MikeKJMU) | **Story points:** 13 | **Estimated hours:** 15

## Objective and scope
Implement a functional achievement catalog, progress tracking, immediate permanent rewards, achievement screen, and deck builder integration. All four classes are available from the beginning. Each has 15 combat designs (9 starting, 6 locked) and five class-earned universal Energy rewards. Six universal Energy designs start unlocked. Total: 60 combat + 26 Energy = 86 designs, 42 initially available and 44 unlockable. There are 53 achievements: 24 combat rewards, 20 Energy rewards, nine adventure achievements. The balance target is all rewards attainable within approximately 20 completed territory adventures across classes, subject to playtesting; do not automatically award rewards at that threshold.

## Existing source and compatibility
Baseline commit 9fce30c. `dev/profiles.js` initializes `achievements: []`, `classes`, `paths`, and `savedDecks`. `dev/classes/bear/bear.js`, `dev/classes/owl/owlClass.js`, `dev/classes/bunny/bunnyClass.js`, `dev/classes/wolf/wolfClass.js` already associate locked abilities with achievement IDs. `dev/deckBuilder/energyCards.js` provides `isEnergyCardUnlocked` and achievement-linked Energy definitions. `dev/deckBuilder/deckBuilder.js` provides `isDeckCardUnlocked` and validation; `dev/deckBuilder/deckBuilderScreen.js` renders locked cards. Reuse existing IDs and ownership checks. Rabbit is the display name; bunny remains the existing internal identifier. Update old requirement descriptions to the approved requirements below, including legacy Bear IDs whose names no longer describe the threshold. Do not silently revoke previously earned rewards.

## Complete reward catalog
Every row is one achievement; the reward name is the existing card name. Requirements apply only while playing the indicated class. E = universal Energy reward; C = class-specific combat reward. Existing IDs below are verified against the source catalog.

### Bear
| Reward | Type | Existing achievement ID | Requirement |
|---|---|---|---|
| Steady Energy | E | bear_steady_energy | Generate 100 cumulative Armor |
| Sturdy Energy | E | bear_sturdy_energy | Win 3 encounters below 50% Sanity |
| Bleeding Energy | E | bear_bleeding_energy | Deal 50 cumulative actual Bleed damage |
| Fortified Energy | E | bear_fortified_energy | Reach 40 Armor simultaneously |
| Winter Slumber | C | bear_full_sanity_10 | Win 5 encounters at full Sanity |
| Lacerate | C | bear_bleed_150 | Deal 150 cumulative actual Bleed damage |
| Counter Claw | C | bear_armored_kills_25 | Win 10 encounters with Armor remaining |
| Iron Resolve | E | bear_iron_resolve | Defeat Corrupted Bear as Bear once |
| Unbreakable | C | bear_armor_500 | Generate 500 cumulative Armor |
| Primal Fury | C | bear_defeat_50 | Defeat Corrupted Bear as Bear twice |
| Crushing Claws | C | bear_bleed_boss | Defeat Corrupted Bear as Bear three times |

### Owl
| Reward | Type | Existing achievement ID | Requirement |
|---|---|---|---|
| Reserve Energy | E | owl_reserve_energy | Generate 50 cumulative Energy |
| Heavy Energy | E | owl_heavy_energy | Play 10 combat cards costing at least 3 Energy |
| Patient Energy | E | owl_patient_energy | Reach 100% Insight simultaneously |
| Hunter Energy | E | owl_hunter_energy | Deal 75 damage in one attack |
| Predatory Vision | C | owl_unlock_predatoryVision | Generate 300 percentage points cumulative Insight |
| Heightened Senses | C | owl_unlock_heightenedSenses | Win 3 encounters below 50% Sanity |
| Calculated Assault | C | owl_unlock_calculatedAssault | Consume exactly 100% Insight on 3 attacks |
| Fatal Descent | C | owl_unlock_fatalDescent | Deal 150 damage in one attack |
| Midnight Hunt | C | owl_unlock_midnightHunt | Defeat Corrupted Owl as Owl once |
| Ancient Instinct | E | owl_ancient_instinct | Defeat Corrupted Owl as Owl twice |
| Perfect Foresight | C | owl_unlock_perfectForesight | Defeat Corrupted Owl as Owl three times |

### Rabbit
| Reward | Type | Existing achievement ID | Requirement |
|---|---|---|---|
| Quick Energy | E | bunny_quick_energy | Play 50 cumulative cards |
| Venom Energy | E | bunny_venom_energy | Apply 30 cumulative Poison |
| Toxic Surge | E | bunny_toxic_surge | Reach 15 Poison on enemy simultaneously |
| Rapid Energy | E | bunny_rapid_energy | Play 5 cards in one turn |
| Rapid Reflexes | C | bunny_unlock_rapidReflexes | Play 15 combat cards with zero effective cost |
| Virulent Strike | C | bunny_unlock_virulentStrike | Apply 100 cumulative Poison |
| Blood Remedy | C | bunny_unlock_bloodRemedy | Win 3 encounters below 50% Sanity |
| Relentless Assault | C | bunny_unlock_relentlessAssault | Play 7 cards in one turn |
| Venomous Bloom | E | bunny_venomous_bloom | Defeat Corrupted Rabbit as Rabbit once |
| Toxic Overload | C | bunny_unlock_toxicOverload | Defeat Corrupted Rabbit as Rabbit twice |
| Venom Execution | C | bunny_unlock_venomExecution | Defeat Corrupted Rabbit as Rabbit three times |

### Wolf
| Reward | Type | Existing achievement ID | Requirement |
|---|---|---|---|
| Pack Instinct | E | wolf_pack_instinct | Resolve 10 cumulative Packmate replications |
| Predatory Focus | E | wolf_predatory_focus | Reach 100% Packmate chance |
| Howling Momentum | E | wolf_howling_momentum | Resolve 3 Packmate replications in one turn |
| Predatory Instinct | C | wolf_unlock_predatoryInstinct | Resolve 30 cumulative Packmate replications |
| Pack Tactics | C | wolf_unlock_packTactics | Reach 200% Packmate chance |
| Unwavering Loyalty | C | wolf_unlock_unwaveringLoyalty | Restore 50 actual Sanity through Packmates |
| Alpha's Command | C | wolf_unlock_alphasCommand | Replicate one combat ability twice |
| Call of the Pack | E | wolf_call_of_the_pack | Complete one territory as Wolf |
| Call of the Wild | C | wolf_unlock_callOfTheWild | Resolve 100 cumulative Packmate replications |
| Alpha's Blessing | E | wolf_alphas_blessing | Defeat Corrupted Wolf as Wolf once |
| Moonlit Hunt | C | wolf_unlock_moonlitHunt | Defeat Corrupted Wolf as Wolf twice |

## Adventure achievements
These are profile-wide, regardless of class. Proposed new stable IDs (not existing source IDs).
| Achievement | Proposed ID | Requirement / reward |
|---|---|---|
| Breaking the Guardian | adventure_bear | Defeat Corrupted Bear |
| Eyes in the Darkness | adventure_owl | Defeat Corrupted Owl |
| Beyond the Shadows | adventure_rabbit | Defeat Corrupted Rabbit |
| Fallen Divinity | adventure_deer | Defeat Corrupted Deer |
| Woodland Protector | adventure_starting_four | Defeat all four distinct starting bosses; unlock Spiky Beast and Bird |
| Breaking the Carapace | adventure_spiky | Defeat Corrupted Spiky Beast |
| Silencing the Song | adventure_bird | Defeat Corrupted Bird |
| Into the Darkness | adventure_first_six | Defeat all six distinct preceding bosses; unlock Corrupted Wolf |
| The Forest Reclaimed | adventure_wolf | Defeat Corrupted Wolf; mark story completed |

Selecting Bear/Owl/Rabbit/Wolf grants access to Bear/Owl/Rabbit/Deer respectively. First victory against any starting boss unlocks all four starting territories. All unlocked territories are replayable by any class. A territory boss victory completes one adventure; a minion victory does not. Repeated boss victories count toward class mastery but cannot substitute for distinct bosses in territory gates. No requirement to use every class for story completion. Wolf mastery refers to Corrupted Wolf, not the starting Deer territory.

## Progress tracking contract
Use resolved gameplay events, not draw-loop polling or animation frames. Suggested events: cardPlayed (effective and printed cost, class, unique action ID), damageResolved (source, target, actual Sanity lost, effect type), healingResolved (actual Sanity restored, source), armorGenerated (actual gain and new total), energyGenerated (actual gain), statusApplied (positive stack delta and new total), insightConsumed (amount actually removed), packmateResolved (parent action ID), encounterWon (enemy ID, boss/minion, final Sanity/max, Armor), territoryWon (run ID, boss ID, class). Emit only from successful actions in a real adventure; exclude test battles, rejected plays and previews. Count periodic damage and immediate damage according to their true source. Count actual Sanity loss after armor and clamp to remaining Sanity; healing excludes overheal. Poison refresh without positive added stacks does not increase cumulative Poison. Track positive Insight gain rather than repeated snapshots. Count resolved Packmate copies, not attempts or native actions; no recursive credit. Cards played count successful Energy and combat cards, not replicated effects. Use final Sanity relative to current modified maximum; exactly 50% is not below 50%. Full Sanity means current equals maximum. Per-turn counters reset at round boundary; lifetime counters persist through loss and abandonment. Check thresholds on each relevant event, including a single event crossing multiple thresholds. Evaluate victory-only criteria before clearing encounter state. Record unique encounter/run IDs or equivalent guards to prevent duplicate victories. For Owl Heavy Energy, confirm whether printed or effective cost is intended before implementing; for multi-hit attacks confirm whether single attack means one damage instance or one card resolution. Do not silently choose incompatible semantics.

## Persistence and integration
Keep `profile.achievements` as the canonical array of completed IDs consumed by existing unlock functions. Proposed additional fields: `achievementProgress` for class-scoped lifetime counters and best values; `adventureProgress` for distinct defeated bosses, unlocked territories, completed runs by class, counterpart victories, storyCompleted. Normalize missing fields on old profiles without discarding existing data; retain unknown IDs safely. Save progress immediately on successful event or reward; handle save failures visibly without claiming a durable unlock. Profile A must never affect profile B. Reopening or refreshing must preserve completed rewards and counters. Do not persist active combat as a resumable run. Restart, defeat, abandonment and fatal events retain earned rewards and lifetime counters but clear temporary counters. Avoid writing stale profile snapshots over newer progress. Keep the existing achievement ID mapping even where legacy Bear ID text differs from approved requirement. Reconcile old displayed achievement descriptions with this catalog.

Coordinate with #39 combat lifecycle for event emission, #40 for feedback, #41 for boss/minion identity, #42 for territory gating, #43 for exactly-once results and reset. Proposed modules under `dev/achievements/`: achievementCatalog.js, achievementManager.js, achievementScreen.js, achievementNotifications.js. Names are suggestions; use the existing project conventions. Centralize requirement definitions so UI and award logic cannot disagree. Keep logic independently testable without p5 rendering.

## Achievement screen and notifications
Connect the main menu Achievements button to a functional screen with Back navigation. Use the existing 1000x650 layout and art style. Five categories: Adventure (9), Bear (11), Owl (11), Rabbit (11), Wolf (11). Display total completed /53 and category completed counts; show each achievement name, requirement, progress, locked/completed state, reward card artwork or territory reward. For lifetime goals show current/target; for peak or one-turn goals show best recorded value or clear completion state; for distinct bosses show checklist or count. Scroll or paginate without clipping. Reward notifications appear immediately, queue multiple rewards without overlapping, and do not block gameplay or duplicate after reload. Use readable text and existing assets; final artistic styling can be polished later.

## Deck builder behavior
Unlocked Energy cards are usable by every class; unlocked combat cards only by their own class. Locked cards remain visible but cannot be added or equipped. Revalidate saved decks on load/equip/start; enforce 40 cards, 10–30 combat and Energy each, at least four distinct combat cards and existing copy limits. Use the selected profile's achievements, not a global unlock list. An earned card becomes available on the next deck builder visit without restarting the browser; never automatically insert it into a deck or mutate an active combat hand. Preserve equipped and saved decks across adventures and profiles. If legacy decks contain invalid cards, report the problem and allow correction rather than silently substituting cards.

## Acceptance and regression tests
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

## Work breakdown
| Task | Hours |
|---|---:|
| Requirements catalog and achievement screen | 4 |
| Condition tracking and immediate awards | 4 |
| Card unlocks, deck builder and profile integration | 4 |
| Notifications, persistence and isolation tests | 3 |
| Total | 15 |

## Definition of done
All acceptance criteria satisfied, source and tests committed and pushed, actual test and coverage results documented, integration verified against #39–#43 and QA. Balance thresholds are approved design targets, not proof that all unlocks can be obtained in 20 runs; report playtest evidence and coordinate any tuning within sprint rules. No new card designs or separate achievement currency are required.


## Approved Achievement Clarifications — December 10, 2026

- Heavy Energy uses the original printed combat card cost,
  regardless of temporary discounts or cost increases.
- Single-attack damage is the combined actual Sanity lost
  during one combat card resolution.
- Multi-hit attacks contribute their combined actual damage.
- Damage absorbed by Armor and excess overkill do not count.
- Subsequent periodic damage does not contribute to the
  original attack's damage total.
- Failed or rejected card plays grant no achievement progress.

### Rabbit Rapid Reflexes Exception

- Rapid Reflexes requires 15 successfully resolved combat
  cards with an effective Energy cost of zero.
- Naturally free cards and cards discounted to zero count.
- Progress accumulates across Rabbit encounters and adventures.
- Energy cards, rejected plays, and replicated effects do not count.
- All other cost-based achievements use original printed costs.

### Achievement Visual Design

- Reuse the Deck Builder's animated corrupted chains for
  locked achievements.
- Darken locked reward artwork while keeping requirements
  and progress readable.
- Completed achievements display full-color artwork.
- Newly unlocked achievements feature a chain-breaking
  animation followed by a golden glow.
- Adventure achievements use boss artwork.
- Maintain visual consistency with the existing game interface.
