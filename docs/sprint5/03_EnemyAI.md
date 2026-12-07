# Implement Strategic Enemy AI, Unique Boss Behavior, and Minion Combat Decks

**Sprint 5 | Julian (JuJulaw) | 8 story points | 15 estimated hours**

## Objective and dependencies
Replace random attack/heal selection with legal, state-aware card decisions for all seven bosses and their corresponding minions. Coordinate with #39 (combat lifecycle) and #40 (interface). AI chooses actions; the shared combat engine validates, spends, resolves, reveals and discards cards. Do not duplicate ability implementations or create a separate combat engine.

Baseline: commit `9fce30c`. `dev/combat/enemyAI.js` currently chooses attack/heal using a health threshold and random chance. `performBossTurn` in `dev/combat/sketch.js` draws from separate combat and energy piles and plays up to three energy cards. Replace that selection flow with the persistent hand defined below. `dev/combat/boss_testing/bossCatalog.js` supplies boss definitions and lifecycle hooks. Keep the boss test harness usable. The existing minion catalog is superseded by the rules below.

## Shared decision contract
- Exactly one opponent, 40 physical cards (20 combat, 20 energy), seven-card hand, zero ordinary carried energy, at most one native combat card per enemy turn. A healing/setup card counts as that combat card. Wolf inherited effects are not extra card plays.
- Start encounter with shuffled deck and seven cards. Never choose from draw pile, discard or player's hidden hand. No mid-turn draws except explicit card effects agreed with combat owner. At round end recycle each side's discard into its draw pile, shuffle, refill retained hand to seven. Preserve card conservation.
- Read current Sanity/max, armor, energy, hand, status stacks, pending modifiers, visible opponent stats and phase. Reject illegal actions, including conditional thresholds, Flight/Greed/Instability restrictions, unaffordable cards and missing handlers. Do not peek at future RNG or player hidden cards.
- Evaluate legal energy sequences and affordable combat candidates. Prefer a guaranteed immediate lethal sequence when available, accounting for armor, piercing, Flight, reductions and actual minion effectiveness. Do not assume a random inherited attack will be lethal. Otherwise choose useful damage, setup, survival or disruption based on boss identity. Avoid self-lethal healing and wasted modifiers. Reevaluate after every energy action; stop immediately on terminal result.
- Energy cards are played before the native combat card. Use only cards in hand; generate sufficient energy and useful secondary effects, not arbitrary three-card limit. Avoid spending excess energy with no benefit. If no legal combat is affordable, retain useful cards and discard selected low-value cards to improve next round. Keep enough energy sources to support retained attacks. Never fabricate energy or discard the whole hand by default.
- Selection should be testable with injected RNG and deterministic tie-breaking. A simple bounded search or scoring policy is acceptable; no machine learning or exhaustive long-horizon solver required. Exact weights and tie-breaks are implementation choices, not balance changes. Do not mutate live state during evaluation; only actual execution invokes effects and consumes RNG.
- Reveal only played cards and resolved inherited ability; communicate energy changes, skipped turns, actual damage/healing and status changes to #40. No hidden hand reveal. Pause safely for settings; invalidate queued actions on defeat, restart or abandonment.

## Boss-specific policies
### Corrupted Bear — Hollowclaw minion
500 Sanity. Attrition through permanent Decay; no self-healing or armor. Prioritize early Decay applications, then conditional damage at 3/5 stacks and Corruption Eruption when stacks justify it. Use Maddening Roar against threatening attacks, Ravaging Charge against armor builds, Withering Maul against healing. Guardian's Last Stand only when its own Sanity threshold permits. Decay does not naturally decrease; tick once per round, never duplicate. Preserve healing reduction duration, pending draws and one-shot armor/damage modifiers. Test thresholds immediately below and at 3, 5 and 25% Sanity.

### Corrupted Owl — Duskwatch minion
350 Sanity. Heavy damage with Exhaustion, not player Insight. Estimate effective damage after permanent and temporary Exhaustion, pending Exhaustion and armor. Prefer recovery energy or bypass when Exhaustion makes attacks weak; piercing is valuable against armor. Compare high base damage with future Exhaustion cost. Preserve pending application and recovery order, one-shot ignore flag, temporary reset and explicitly granted next-turn energy. Never apply newly pending Exhaustion to the attack that created it. Test 0/50/100+ Exhaustion, piercing and bypass, temporary recovery and next-turn energy.

### Corrupted Deer — Withered Fawn minion
400 Sanity; no armor. Offensive corrupted healing damages player. Self-healing without self-Withering damages Deer; with self-Withering it restores Sanity. Player Withering prevents healing during next applicable combat phase; nonstacking. Energy cards cannot apply Withering. Prefer setup through Hollow Blessing or Desecrated Grove when healing is needed, then legal restoration while self-Withering active. Use player Withering against healing builds; avoid redundant application or self-harm unless an intentional tactical benefit is demonstrated. Test self-heal with/without Withering, full Sanity, offensive healing and expiration on correct owner phase.

### Corrupted Spiky Beast — Thornback minion
500 Sanity. Persistent Spikes absorb damage up to a per-opposing-phase allowance; reset allowance, not stacks. Convert spikes to corrupted spikes and transfer on incoming attacks. Transferred Corruption persists; current multiplier 1 + stacks/500, integrate with #39 additive percentage rules. Player healing purifies ordinary spikes, allowance and untransferred corrupted spikes, even at full Sanity; transferred Corruption remains. Prefer building defense early, conversion when sufficient spikes and expected incoming attacks justify it, damage when lethal. Avoid treating spikes as ordinary armor or resetting all stacks each round. Test repeated hits exhausting allowance, next-phase reset, conversion, transfer and purification.

### Corrupted Bird — Blighted Songbird minion
250 Sanity. Flight prevents direct incoming attacks, not periodic damage; expires after applicable opposing phase. While flying cannot attack. Greed prevents healing and Flight, nonstacking; healing above 50% triggers Greed, exactly 50% does not. Energy cannot activate Flight or remove Greed. Prefer legal damage when healthy or Greed active; at low Sanity choose healing/Flight when survival benefit exceeds damage. Do not assume Flight prevents lethal periodic damage. Test just below/exactly/above 50%, Greed restrictions, Flight expiration and periodic lethal.

### Corrupted Rabbit — Shadowfoot minion
600 Sanity. Low direct damage; Leeching Poison is primary pressure and sustain. Prioritize poison applications and poison-dependent effects, especially against low armor, while taking guaranteed lethal when available. Healing uses actual Sanity damage after armor and overkill; obey healing restrictions. Do not use playable Rabbit poison logic or stack independent amplification multipliers. Current resolver halves stacks each round (floor); prior design specified halving when not refreshed. Resolve this discrepancy with #39 before changing behavior. Test armor fully absorbing poison, overkill, refresh/nonrefresh and healing cap.

### Corrupted Wolf — Duskfang minion
750 Sanity. Native combat plus inherited ability from six other bosses; no recursive Wolf replication. Use catalog card-specific rarity weights and energy shifts, select eligible source/ability through existing resolver. Instability 0 allows native and inherited; 1 native only; 2 neither. Epic/legendary penalties follow existing resolver and expire after applicable next turn, not immediately. Evaluate native damage and expected inherited utility without guaranteeing random results. Respect inherited Exhaustion, Withering, Flight/Greed, Spikes/Corruption and Leeching Poison hooks. Flight takes priority over spike interactions. Never select Wolf as inherited source; inherited ability does not consume another hand card or cost. Test all six sources, rarity boundaries, shifts, unavailable inherited abilities, Instability 0/1/2, inherited expiration and no recursion.

## Minion contract (all seven)
All minions have exactly 150 maximum and starting Sanity, independent of player adventure buffs. Use the corresponding boss's complete deck, AI, effects and card artwork; retain unique minion portrait/name. No mixed playable-class decks or separate minion cards. Incomplete Corruption is an inherent, nonremovable, nonstacking modifier chosen once per encounter at 25%, 50% or 75% (equal probabilities). Scale direct damage, periodic damage and healing once before ordinary modifiers and armor. Do not scale energy, cost, stack application, duration, thresholds, armor, spikes or Flight. Replace existing post-resolution damage multiplier, not layer on top. Example: 20 base damage at 50% becomes 10, then 8 armor leaves 2 Sanity loss. AI uses effective values for decisions. Never reroll during encounter. Coordinate rounding and source attribution for periodic/leech healing with #39; do not double-scale healing derived from already scaled damage without agreed rule.

## Source card reference
The following tables reproduce catalog effect text, costs, copies and rarity from the supplied baseline, not new balance proposals. Ability handlers remain authoritative for implementation; reconcile any description/handler discrepancy with team. Each catalog is paired with its `*Abilities.js` file in the same directory.

### `dev/classes/boss/corruptedBear/corruptedBear.js`

**abilities**

| Card / ID | Rarity | Copies | Cost | Catalog effect |
|---|---|---:|---:|---|
| Rotting Swipe (`rottingSwipe`) | common | 3 | 1 | Deal 4 damage and apply 1 Decay. |
| Infected Bite (`infectedBite`) | common | 3 | 1 | Deal 7 damage, or 10 if the target has at least 3 Decay. |
| Festering Claws (`festeringClaws`) | common | 3 | 1 | Deal 2 damage and apply 2 Decay. |
| Maddening Roar (`maddeningRoar`) | rare | 2 | 1 | Deal 3 damage; target's next damaging attack deals 25% less damage. |
| Ravaging Charge (`ravagingCharge`) | rare | 2 | 2 | Deal 8 damage; target's next Armor-generating card grants 50% less Armor. |
| Crushing Embrace (`crushingEmbrace`) | rare | 2 | 2 | Deal 8 damage and apply 1 Decay. |
| Withering Maul (`witheringMaul`) | epic | 2 | 2 | Deal 6 damage; target restores 50% less Sanity for its next 2 turns. |
| Spreading Rot (`spreadingRot`) | epic | 1 | 2 | Apply 2 Decay, or 3 if the target already has at least 5 Decay. |
| Corruption Eruption (`corruptionEruption`) | legendary | 1 | 3 | Deal 12 damage plus 1 per 3 Decay stacks on the target. |
| Guardian's Last Stand (`guardiansLastStand`) | legendary | 1 | 3 | At 25% Sanity or below, deal 16 damage and apply 2 Decay. |

Unique entries extracted: 10.

**energyCards**

| Card / ID | Rarity | Copies | Cost | Catalog effect |
|---|---|---:|---:|---|
| Corrupted Essence (`corruptedEssence`) | common | 3 | — | Gain 1 Energy. |
| Tainted Flow (`taintedFlow`) | common | 3 | — | Gain 1 Energy. The player's next healing effect restores 25% less Sanity. |
| Decay Infusion (`decayInfusion`) | common | 3 | — | Gain 1 Energy. Apply 1 Decay. |
| Blighted Renewal (`blightedRenewal`) | rare | 2 | — | Gain 1 Energy. Draw 1 card. |
| Unstable Surge (`unstableSurge`) | rare | 2 | — | Gain 2 Energy. The player's next damaging attack deals 25% less damage. |
| Corrupted Momentum (`corruptedMomentum`) | rare | 2 | — | Gain 2 Energy. Apply 1 Decay. |
| Withering Current (`witheringCurrent`) | epic | 2 | — | Gain 2 Energy. The player heals 50% less for their next turn. |
| Overwhelming Torrents (`overwhelmingTorrents`) | epic | 1 | — | Gain 2 Energy. If the player has 5+ Decay, gain 3 Energy instead. |
| Corruption Well (`corruptionWell`) | legendary | 1 | — | Gain 3 Energy. Apply 2 Decay. |
| Feral Resonance (`feralResonance`) | legendary | 1 | — | Gain 3 Energy. The player's next Armor-generating card produces 50% less Armor. |

Unique entries extracted: 10.

### `dev/classes/boss/corruptedBird/corruptedBird.js`

**abilities**

| Card / ID | Rarity | Copies | Cost | Catalog effect |
|---|---|---:|---:|---|
| Rapid Peck (`rapidPeck`) | common | 3 | 1 | Deal 5 damage. |
| Swift Talons (`swiftTalons`) | common | 3 | 1 | Deal 8 damage. |
| Restful Flight (`restfulFlight`) | common | 3 | 1 | Restore 5 Sanity and activate Flight. |
| Swooping Strike (`swoopingStrike`) | rare | 2 | 2 | Deal 12 damage. |
| Soaring Recovery (`soaringRecovery`) | rare | 2 | 2 | Restore 10 Sanity and activate Flight. |
| Retaliating Talons (`retaliatingTalons`) | rare | 2 | 2 | Deal 14 damage. |
| Diving Assault (`divingAssault`) | epic | 2 | 3 | Deal 18 damage. |
| Peaceful Skies (`peacefulSkies`) | epic | 2 | 3 | Restore 20 Sanity and activate Flight. |
| Desperate Escape (`desperateEscape`) | legendary | 1 | 4 | Restore 35 Sanity and activate Flight. |

Unique entries extracted: 9.

**energyCards**

| Card / ID | Rarity | Copies | Cost | Catalog effect |
|---|---|---:|---:|---|
| Corrupted Energy (`corruptedEnergy`) | common | 5 | — | Gain 1 Energy. |
| Twisted Energy (`twistedEnergy`) | common | 5 | — | Gain 2 Energy. |
| Feathered Energy (`featheredEnergy`) | rare | 3 | — | Gain 1 Energy. Your next damaging combat card deals 2 additional damage. |
| Swift Energy (`swiftEnergy`) | rare | 3 | — | Gain 1 Energy. Your next damaging combat card deals 4 additional damage. |
| Soaring Essence (`soaringEssence`) | epic | 2 | — | Gain 2 Energy. Your next healing combat card restores 5 additional Sanity. |
| Windborne Spirit (`windborneSpirit`) | legendary | 2 | — | Gain 3 Energy. Your next healing combat card restores 10 additional Sanity. |

Unique entries extracted: 6.

### `dev/classes/boss/corruptedDeer/corruptedDeer.js`

**abilities**

| Card / ID | Rarity | Copies | Cost | Catalog effect |
|---|---|---:|---:|---|
| Thorn Strike (`thornStrike`) | common | 3 | 1 | Deal 12 damage. |
| Twisted Blessing (`twistedBlessing`) | common | 3 | 1 | Attempt to restore 15 Sanity to the enemy, dealing 15 damage instead. |
| Withering Touch (`witheringTouch`) | common | 3 | 1 | Deal 8 damage and apply Withering to the enemy. |
| Corrupted Restoration (`corruptedRestoration`) | rare | 2 | 2 | Attempt to restore 25 Sanity to yourself. |
| Hollow Blessing (`hollowBlessing`) | rare | 2 | 2 | Deal 20 damage and apply Withering to yourself. |
| Blighted Antlers (`blightedAntlers`) | rare | 2 | 2 | Deal 25 damage. |
| Desecrated Grove (`desecratedGrove`) | epic | 2 | 3 | Deal 30 damage and apply Withering to yourself and the enemy. |
| False Salvation (`falseSalvation`) | epic | 1 | 3 | Attempt to restore 50 Sanity to yourself. |
| Nature's Betrayal (`naturesBetrayal`) | legendary | 1 | 4 | Deal 45 damage and apply Withering to the enemy. |
| Final Benediction (`finalBenediction`) | legendary | 1 | 4 | Attempt to restore 75 Sanity to yourself. |

Unique entries extracted: 10.

**energyCards**

| Card / ID | Rarity | Copies | Cost | Catalog effect |
|---|---|---:|---:|---|
| Corrupted Energy (`corruptedEnergy`) | common | 5 | — | Gain 1 Energy. |
| Twisted Energy (`twistedEnergy`) | common | 5 | — | Gain 2 Energy. |
| Decaying Spirit (`decayingSpirit`) | rare | 3 | — | Gain 1 Energy. Attempt to restore 5 Sanity to yourself. |
| Hollow Spirit (`hollowSpirit`) | rare | 3 | — | Gain 1 Energy. Your next damaging combat card deals 5 additional damage. |
| Blighted Essence (`blightedEssence`) | epic | 2 | — | Gain 2 Energy. If the enemy has Withering, deal 5 damage. |
| Forsaken Blessing (`forsakenBlessing`) | legendary | 2 | — | Gain 3 Energy. Attempt to restore 15 Sanity to yourself. |

Unique entries extracted: 6.

### `dev/classes/boss/corruptedOwl/corruptedOwl.js`

**abilities**

| Card / ID | Rarity | Copies | Cost | Catalog effect |
|---|---|---:|---:|---|
| Shattered Feathers (`shatteredFeathers`) | common | 3 | 2 | Deal 15 damage. Gain 10% Exhaustion. |
| Corrupted Wing Gust (`corruptedWingGust`) | common | 3 | 2 | Deal 12 damage. Reduce the player's next attack damage by 15%. Gain 10% Exhaustion. |
| Jagged Talons (`jaggedTalons`) | common | 3 | 2 | Deal 20 damage. Gain 20% Exhaustion. |
| Relentless Barrage (`relentlessBarrage`) | rare | 2 | 3 | Deal 28 damage. Gain 25% Exhaustion. |
| Piercing Feathers (`piercingFeathers`) | rare | 2 | 3 | Deal 22 damage ignoring Armor. Gain 25% Exhaustion. |
| Reckless Descent (`recklessDescent`) | rare | 2 | 3 | Deal 35 damage. Gain 35% Exhaustion. |
| Shattered Sky (`shatteredSky`) | epic | 2 | 4 | Deal 40 damage. Gain 40% Exhaustion. |
| Fatal Descent (`fatalDescent`) | epic | 1 | 4 | Deal 45 damage. Gain 50% Exhaustion. |
| Midnight Terror (`midnightTerror`) | legendary | 1 | 4 | Deal 35 damage. Reduce the player's next attack damage by 40%. Gain 40% Exhaustion. |
| Blind Fury (`blindFury`) | legendary | 1 | 5 | Deal 55 damage. Gain 60% Exhaustion. |

Unique entries extracted: 10.

**energyCards**

| Card / ID | Rarity | Copies | Cost | Catalog effect |
|---|---|---:|---:|---|
| Corrupted Energy (`corruptedEnergy`) | common | 3 | — | Gain 1 Energy. |
| Restful Energy (`restfulEnergy`) | common | 3 | — | Gain 1 Energy. Reduce Exhaustion by 5% this turn. |
| Fractured Energy (`fracturedEnergy`) | common | 3 | — | Gain 2 Energy. |
| Lingering Energy (`lingeringEnergy`) | rare | 2 | — | Gain 1 Energy now and 1 next turn. |
| Focused Recovery (`focusedRecovery`) | rare | 2 | — | Gain 1 Energy. Reduce Exhaustion by 10% this turn. |
| Reckless Energy (`recklessEnergy`) | rare | 2 | — | Gain 3 Energy. Increase Exhaustion by 20% this turn. |
| Midnight Respite (`midnightRespite`) | epic | 2 | — | Gain 2 Energy. Reduce Exhaustion by 5% this turn. |
| Unstable Power (`unstablePower`) | epic | 1 | — | Gain 4 Energy. Increase Exhaustion by 30% this turn. |
| Unrestrained Power (`unrestrainedPower`) | legendary | 1 | — | Gain 5 Energy. Increase Exhaustion by 40% this turn. |
| Moment of Clarity (`momentOfClarity`) | legendary | 1 | — | Gain 1 Energy. Your next attack ignores all Exhaustion. |

Unique entries extracted: 10.

### `dev/classes/boss/corruptedRabbit/corruptedRabbit.js`

**abilities**

| Card / ID | Rarity | Copies | Cost | Catalog effect |
|---|---|---:|---:|---|
| Venomous Scratch (`venomousScratch`) | common | 3 | 1 | Deal 2 damage and apply 3 Leeching Poison. |
| Toxic Bite (`toxicBite`) | common | 3 | 1 | Apply 5 Leeching Poison. |
| Creeping Infection (`creepingInfection`) | common | 3 | 1 | Apply 4 Leeching Poison. |
| Infectious Wound (`infectiousWound`) | rare | 2 | 2 | Apply 8 Leeching Poison. |
| Parasitic Fang (`parasiticFang`) | rare | 2 | 2 | Deal 3 damage and apply 6 Leeching Poison. |
| Toxic Infestation (`toxicInfestation`) | rare | 2 | 2 | Apply 9 Leeching Poison. |
| Festering Infection (`festeringInfection`) | epic | 2 | 3 | Apply 12 Leeching Poison. |
| Parasitic Bloom (`parasiticBloom`) | epic | 2 | 3 | Apply 15 Leeching Poison. |
| Corrupted Venom (`corruptedVenom`) | legendary | 1 | 4 | Apply 20 Leeching Poison. |

Unique entries extracted: 9.

**energyCards**

| Card / ID | Rarity | Copies | Cost | Catalog effect |
|---|---|---:|---:|---|
| Corrupted Energy (`corruptedEnergy`) | common | 5 | — | Gain 1 Energy. |
| Twisted Energy (`twistedEnergy`) | common | 5 | — | Gain 2 Energy. |
| Infectious Energy (`infectiousEnergy`) | rare | 3 | — | Gain 1 Energy and apply 1 Leeching Poison. |
| Parasitic Energy (`parasiticEnergy`) | rare | 3 | — | Gain 1 Energy. Your next combat card applies 2 additional Leeching Poison. |
| Festering Essence (`festeringEssence`) | epic | 2 | — | Gain 2 Energy and apply 3 Leeching Poison. |
| Ravenous Essence (`ravenousEssence`) | legendary | 2 | — | Gain 3 Energy. Your next combat card applies 5 additional Leeching Poison. |

Unique entries extracted: 6.

### `dev/classes/boss/corruptedSpikyBeast/corruptedSpikyBeast.js`

**abilities**

| Card / ID | Rarity | Copies | Cost | Catalog effect |
|---|---|---:|---:|---|
| Spike Growth (`spikeGrowth`) | common | 3 | 1 | Gain 15 Spikes. |
| Barbed Strike (`barbedStrike`) | common | 3 | 1 | Deal 5 damage and gain 10 Spikes. |
| Jagged Claw (`jaggedClaw`) | common | 3 | 1 | Deal 10 damage. |
| Hardened Carapace (`hardenedCarapace`) | rare | 2 | 2 | Gain 35 Spikes. |
| Piercing Charge (`piercingCharge`) | rare | 2 | 2 | Deal 12 damage and gain 15 Spikes. |
| Corrupted Coating (`corruptedCoating`) | rare | 2 | 2 | Convert all Spikes into Corrupted Spikes. |
| Jagged Assault (`jaggedAssault`) | epic | 2 | 3 | Deal 20 damage and gain 20 Spikes. |
| Toxic Carapace (`toxicCarapace`) | epic | 2 | 3 | Gain 25 Spikes, then convert all Spikes into Corrupted Spikes. |
| Corrupted Evolution (`corruptedEvolution`) | legendary | 1 | 4 | Gain 50 Spikes, then convert all Spikes into Corrupted Spikes. |

Unique entries extracted: 9.

**energyCards**

| Card / ID | Rarity | Copies | Cost | Catalog effect |
|---|---|---:|---:|---|
| Corrupted Energy (`corruptedEnergy`) | common | 5 | — | Gain 1 Energy. |
| Twisted Energy (`twistedEnergy`) | common | 5 | — | Gain 2 Energy. |
| Barbed Energy (`barbedEnergy`) | rare | 3 | — | Gain 1 Energy and 5 Spikes. |
| Jagged Energy (`jaggedEnergy`) | rare | 3 | — | Gain 1 Energy and 10 Spikes. |
| Hardened Essence (`hardenedEssence`) | epic | 2 | — | Gain 2 Energy and 15 Spikes. |
| Primal Carapace (`primalCarapace`) | legendary | 2 | — | Gain 3 Energy and 25 Spikes. |

Unique entries extracted: 6.

### `dev/classes/boss/corruptedWolf/corruptedWolf.js`

**abilities**

| Card / ID | Rarity | Copies | Cost | Catalog effect |
|---|---|---:|---:|---|
| Corrupted Scratch (`corruptedScratch`) | common | 3 | 1 | Deal 3 damage and replicate a corrupted ability. |
| Hollow Bite (`hollowBite`) | common | 3 | 1 | Deal 5 damage and replicate a corrupted ability. |
| Empty Claw (`emptyClaw`) | common | 3 | 1 | Deal 4 damage and replicate a corrupted ability. |
| Twisted Fang (`twistedFang`) | rare | 2 | 2 | Deal 6 damage and replicate a corrupted ability. |
| Fractured Strike (`fracturedStrike`) | rare | 2 | 2 | Deal 8 damage and replicate a corrupted ability. |
| Corrupted Lunge (`corruptedLunge`) | rare | 2 | 2 | Deal 7 damage and replicate a corrupted ability. |
| Shattered Identity (`shatteredIdentity`) | epic | 2 | 3 | Deal 10 damage and replicate a corrupted ability. |
| Consuming Darkness (`consumingDarkness`) | epic | 2 | 3 | Deal 12 damage and replicate a corrupted ability. |
| Embodiment of Corruption (`embodimentOfCorruption`) | legendary | 1 | 4 | Deal 15 damage and replicate a corrupted ability. |

Unique entries extracted: 9.

**energyCards**

| Card / ID | Rarity | Copies | Cost | Catalog effect |
|---|---|---:|---:|---|
| Corrupted Energy (`corruptedEnergy`) | common | 5 | — | Gain 1 Energy. |
| Twisted Energy (`twistedEnergy`) | common | 5 | — | Gain 2 Energy. |
| Fractured Energy (`fracturedEnergy`) | rare | 3 | — | Gain 1 Energy. Shift 10 percentage points from Common to Rare replication. |
| Unstable Energy (`unstableEnergy`) | rare | 3 | — | Gain 1 Energy. Shift 5 percentage points from Rare to Epic replication. |
| Distorted Essence (`distortedEssence`) | epic | 2 | — | Gain 2 Energy. Shift 15 percentage points from Common to Epic replication. |
| Essence of Corruption (`essenceOfCorruption`) | legendary | 2 | — | Gain 3 Energy. Shift 5 percentage points from Epic to Legendary replication. |

Unique entries extracted: 6.

## Acceptance tests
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

## Work breakdown
| Task | Hours |
|---|---:|
| Review shared selection and lethal evaluation | 3 |
| Energy sequencing, retention and discard | 3 |
| Seven boss and minion policies | 6 |
| Scenario tests and one-attack enforcement | 3 |
| Total | 15 |

## Definition of done
Acceptance criteria pass; coordinate #39 and #40 contracts, fix relevant style errors, contribute measured non-GUI coverage toward sprint-wide 90%, report actual results and tested commit. Do not change card balance or expand scope without team agreement. Document unresolved rule decisions before implementation.
