# Create and Integrate Boss Combat and Energy Card Artwork

**Sprint 5 | Mike (MikeKJMU) | 13 story points | 13 estimated hours**

## Objective
Produce finished PNG cards using the existing playable-card visual template, changing illustrations to match each corrupted ability. Preserve typography, layout, rarity borders, cost, name and effect text. No new abilities or balance changes. Minions reuse corresponding boss artwork. Coordinate with #39, #40 and #41.

## Production inventory
Baseline 9fce30c. The following inventory is extracted from the seven boss definition files. Existing paths are preserved; null image fields require new paths. Proposed new filenames follow the Bear convention. Verify actual assets locally before generating replacements; the supplied archive excludes PNGs.


### corruptedBear
Source: `dev/classes/boss/corruptedBear/corruptedBear.js`


**Combat (10 designs)**

| Card / ID | Rarity | Cost | Image reference | Effect |
|---|---|---:|---|---|
| Rotting Swipe (`rottingSwipe`) | common | 1 | assets/cards/boss/corrupted_bear/combat/01_Rotting_Swipe.png | Deal 4 damage and apply 1 Decay. |
| Infected Bite (`infectedBite`) | common | 1 | assets/cards/boss/corrupted_bear/combat/02_Infected_Bite.png | Deal 7 damage, or 10 if the target has at least 3 Decay. |
| Festering Claws (`festeringClaws`) | common | 1 | assets/cards/boss/corrupted_bear/combat/03_Festering_Claws.png | Deal 2 damage and apply 2 Decay. |
| Maddening Roar (`maddeningRoar`) | rare | 1 | assets/cards/boss/corrupted_bear/combat/04_Maddening_Roar.png | Deal 3 damage; target's next damaging attack deals 25% less damage. |
| Ravaging Charge (`ravagingCharge`) | rare | 2 | assets/cards/boss/corrupted_bear/combat/05_Ravaging_Charge.png | Deal 8 damage; target's next Armor-generating card grants 50% less Armor. |
| Crushing Embrace (`crushingEmbrace`) | rare | 2 | assets/cards/boss/corrupted_bear/combat/06_Crushing_Embrace.png | Deal 8 damage and apply 1 Decay. |
| Withering Maul (`witheringMaul`) | epic | 2 | assets/cards/boss/corrupted_bear/combat/07_Withering_Maul.png | Deal 6 damage; target restores 50% less Sanity for its next 2 turns. |
| Spreading Rot (`spreadingRot`) | epic | 2 | assets/cards/boss/corrupted_bear/combat/08_Spreading_Rot.png | Apply 2 Decay, or 3 if the target already has at least 5 Decay. |
| Corruption Eruption (`corruptionEruption`) | legendary | 3 | assets/cards/boss/corrupted_bear/combat/09_Corruption_Eruption.png | Deal 12 damage plus 1 per 3 Decay stacks on the target. |
| Guardian's Last Stand (`guardiansLastStand`) | legendary | 3 | assets/cards/boss/corrupted_bear/combat/10_Guardians_Last_Stand.png | At 25% Sanity or below, deal 16 damage and apply 2 Decay. |

**Energy (10 designs)**

| Card / ID | Rarity | Cost | Image reference | Effect |
|---|---|---:|---|---|
| Corrupted Essence (`corruptedEssence`) | common | — | assets/cards/boss/corrupted_bear/energy/01_Corrupted_Essence.png | Gain 1 Energy. |
| Tainted Flow (`taintedFlow`) | common | — | assets/cards/boss/corrupted_bear/energy/02_Tainted_Flow.png | Gain 1 Energy. The player's next healing effect restores 25% less Sanity. |
| Decay Infusion (`decayInfusion`) | common | — | assets/cards/boss/corrupted_bear/energy/03_Decay_Infusion.png | Gain 1 Energy. Apply 1 Decay. |
| Blighted Renewal (`blightedRenewal`) | rare | — | assets/cards/boss/corrupted_bear/energy/04_Blighted_Renewal.png | Gain 1 Energy. Draw 1 card. |
| Unstable Surge (`unstableSurge`) | rare | — | assets/cards/boss/corrupted_bear/energy/05_Unstable_Surge.png | Gain 2 Energy. The player's next damaging attack deals 25% less damage. |
| Corrupted Momentum (`corruptedMomentum`) | rare | — | assets/cards/boss/corrupted_bear/energy/06_Corrupted_Momentum.png | Gain 2 Energy. Apply 1 Decay. |
| Withering Current (`witheringCurrent`) | epic | — | assets/cards/boss/corrupted_bear/energy/07_Withering_Current.png | Gain 2 Energy. The player heals 50% less for their next turn. |
| Overwhelming Torrents (`overwhelmingTorrents`) | epic | — | assets/cards/boss/corrupted_bear/energy/08_Overwhelming_Torrents.png | Gain 2 Energy. If the player has 5+ Decay, gain 3 Energy instead. |
| Corruption Well (`corruptionWell`) | legendary | — | assets/cards/boss/corrupted_bear/energy/09_Corruption_Well.png | Gain 3 Energy. Apply 2 Decay. |
| Feral Resonance (`feralResonance`) | legendary | — | assets/cards/boss/corrupted_bear/energy/10_Feral_Resonance.png | Gain 3 Energy. The player's next Armor-generating card produces 50% less Armor. |

### corruptedBird
Source: `dev/classes/boss/corruptedBird/corruptedBird.js`


**Combat (9 designs)**

| Card / ID | Rarity | Cost | Image reference | Effect |
|---|---|---:|---|---|
| Rapid Peck (`rapidPeck`) | common | 1 | null | Deal 5 damage. |
| Swift Talons (`swiftTalons`) | common | 1 | null | Deal 8 damage. |
| Restful Flight (`restfulFlight`) | common | 1 | null | Restore 5 Sanity and activate Flight. |
| Swooping Strike (`swoopingStrike`) | rare | 2 | null | Deal 12 damage. |
| Soaring Recovery (`soaringRecovery`) | rare | 2 | null | Restore 10 Sanity and activate Flight. |
| Retaliating Talons (`retaliatingTalons`) | rare | 2 | null | Deal 14 damage. |
| Diving Assault (`divingAssault`) | epic | 3 | null | Deal 18 damage. |
| Peaceful Skies (`peacefulSkies`) | epic | 3 | null | Restore 20 Sanity and activate Flight. |
| Desperate Escape (`desperateEscape`) | legendary | 4 | null | Restore 35 Sanity and activate Flight. |

**Energy (6 designs)**

| Card / ID | Rarity | Cost | Image reference | Effect |
|---|---|---:|---|---|
| Corrupted Energy (`corruptedEnergy`) | common | — | null | Gain 1 Energy. |
| Twisted Energy (`twistedEnergy`) | common | — | null | Gain 2 Energy. |
| Feathered Energy (`featheredEnergy`) | rare | — | null | Gain 1 Energy. Your next damaging combat card deals 2 additional damage. |
| Swift Energy (`swiftEnergy`) | rare | — | null | Gain 1 Energy. Your next damaging combat card deals 4 additional damage. |
| Soaring Essence (`soaringEssence`) | epic | — | null | Gain 2 Energy. Your next healing combat card restores 5 additional Sanity. |
| Windborne Spirit (`windborneSpirit`) | legendary | — | null | Gain 3 Energy. Your next healing combat card restores 10 additional Sanity. |

### corruptedDeer
Source: `dev/classes/boss/corruptedDeer/corruptedDeer.js`


**Combat (10 designs)**

| Card / ID | Rarity | Cost | Image reference | Effect |
|---|---|---:|---|---|
| Thorn Strike (`thornStrike`) | common | 1 | null | Deal 12 damage. |
| Twisted Blessing (`twistedBlessing`) | common | 1 | null | Attempt to restore 15 Sanity to the enemy, dealing 15 damage instead. |
| Withering Touch (`witheringTouch`) | common | 1 | null | Deal 8 damage and apply Withering to the enemy. |
| Corrupted Restoration (`corruptedRestoration`) | rare | 2 | null | Attempt to restore 25 Sanity to yourself. |
| Hollow Blessing (`hollowBlessing`) | rare | 2 | null | Deal 20 damage and apply Withering to yourself. |
| Blighted Antlers (`blightedAntlers`) | rare | 2 | null | Deal 25 damage. |
| Desecrated Grove (`desecratedGrove`) | epic | 3 | null | Deal 30 damage and apply Withering to yourself and the enemy. |
| False Salvation (`falseSalvation`) | epic | 3 | null | Attempt to restore 50 Sanity to yourself. |
| Nature's Betrayal (`naturesBetrayal`) | legendary | 4 | null | Deal 45 damage and apply Withering to the enemy. |
| Final Benediction (`finalBenediction`) | legendary | 4 | null | Attempt to restore 75 Sanity to yourself. |

**Energy (6 designs)**

| Card / ID | Rarity | Cost | Image reference | Effect |
|---|---|---:|---|---|
| Corrupted Energy (`corruptedEnergy`) | common | — | null | Gain 1 Energy. |
| Twisted Energy (`twistedEnergy`) | common | — | null | Gain 2 Energy. |
| Decaying Spirit (`decayingSpirit`) | rare | — | null | Gain 1 Energy. Attempt to restore 5 Sanity to yourself. |
| Hollow Spirit (`hollowSpirit`) | rare | — | null | Gain 1 Energy. Your next damaging combat card deals 5 additional damage. |
| Blighted Essence (`blightedEssence`) | epic | — | null | Gain 2 Energy. If the enemy has Withering, deal 5 damage. |
| Forsaken Blessing (`forsakenBlessing`) | legendary | — | null | Gain 3 Energy. Attempt to restore 15 Sanity to yourself. |

### corruptedOwl
Source: `dev/classes/boss/corruptedOwl/corruptedOwl.js`


**Combat (10 designs)**

| Card / ID | Rarity | Cost | Image reference | Effect |
|---|---|---:|---|---|
| Shattered Feathers (`shatteredFeathers`) | common | 2 | assets/cards/boss/corrupted_owl/combat/Shattered Feathers Combat Card.png | Deal 15 damage. Gain 10% Exhaustion. |
| Corrupted Wing Gust (`corruptedWingGust`) | common | 2 | assets/cards/boss/corrupted_owl/combat/Corrupted Owl’s Teal Wind Gust.png | Deal 12 damage. Reduce the player's next attack damage by 15%. Gain 10% Exhaustion. |
| Jagged Talons (`jaggedTalons`) | common | 2 | assets/cards/boss/corrupted_owl/combat/Jagged Talons in the Graveyard.png | Deal 20 damage. Gain 20% Exhaustion. |
| Relentless Barrage (`relentlessBarrage`) | rare | 3 | assets/cards/boss/corrupted_owl/combat/Relentless Barrage_ Corrupted Owl.png | Deal 28 damage. Gain 25% Exhaustion. |
| Piercing Feathers (`piercingFeathers`) | rare | 3 | assets/cards/boss/corrupted_owl/combat/Piercing Feathers_ Moonlit Owl Strike.png | Deal 22 damage ignoring Armor. Gain 25% Exhaustion. |
| Reckless Descent (`recklessDescent`) | rare | 3 | assets/cards/boss/corrupted_owl/combat/Reckless Descent_ Teal Owl Strike.png | Deal 35 damage. Gain 35% Exhaustion. |
| Shattered Sky (`shatteredSky`) | epic | 4 | assets/cards/boss/corrupted_owl/combat/Shattered Sky_ Corrupted Owl Card.png | Deal 40 damage. Gain 40% Exhaustion. |
| Fatal Descent (`fatalDescent`) | epic | 4 | assets/cards/boss/corrupted_owl/combat/Fatal Descent_ Owlstorm Strike.png | Deal 45 damage. Gain 50% Exhaustion. |
| Midnight Terror (`midnightTerror`) | legendary | 4 | assets/cards/boss/corrupted_owl/combat/Midnight Terror Owl Card.png | Deal 35 damage. Reduce the player's next attack damage by 40%. Gain 40% Exhaustion. |
| Blind Fury (`blindFury`) | legendary | 5 | assets/cards/boss/corrupted_owl/combat/Blind Fury Owl Card.png | Deal 55 damage. Gain 60% Exhaustion. |

**Energy (10 designs)**

| Card / ID | Rarity | Cost | Image reference | Effect |
|---|---|---:|---|---|
| Corrupted Energy (`corruptedEnergy`) | common | — | assets/cards/boss/corrupted_owl/energy/Corrupted Energy Card_ Neon Crystal Ruins.png | Gain 1 Energy. |
| Restful Energy (`restfulEnergy`) | common | — | assets/cards/boss/corrupted_owl/energy/Restful Energy Fantasy Card.png | Gain 1 Energy. Reduce Exhaustion by 5% this turn. |
| Fractured Energy (`fracturedEnergy`) | common | — | assets/cards/boss/corrupted_owl/energy/Fractured Energy Crystal Card.png | Gain 2 Energy. |
| Lingering Energy (`lingeringEnergy`) | rare | — | assets/cards/boss/corrupted_owl/energy/Lingering Energy Fantasy Card.png | Gain 1 Energy now and 1 next turn. |
| Focused Recovery (`focusedRecovery`) | rare | — | assets/cards/boss/corrupted_owl/energy/Focused Recovery Card with Moonlit Owl Relic.png | Gain 1 Energy. Reduce Exhaustion by 10% this turn. |
| Reckless Energy (`recklessEnergy`) | rare | — | assets/cards/boss/corrupted_owl/energy/Reckless Energy_ Crystal Moonburst.png | Gain 3 Energy. Increase Exhaustion by 20% this turn. |
| Midnight Respite (`midnightRespite`) | epic | — | assets/cards/boss/corrupted_owl/energy/Midnight Respite_ Mystic Owl Card.png | Gain 2 Energy. Reduce Exhaustion by 5% this turn. |
| Unstable Power (`unstablePower`) | epic | — | assets/cards/boss/corrupted_owl/energy/Unstable Power Energy Card.png | Gain 4 Energy. Increase Exhaustion by 30% this turn. |
| Unrestrained Power (`unrestrainedPower`) | legendary | — | assets/cards/boss/corrupted_owl/energy/Unrestrained Power Fantasy Card.png | Gain 5 Energy. Increase Exhaustion by 40% this turn. |
| Moment of Clarity (`momentOfClarity`) | legendary | — | assets/cards/boss/corrupted_owl/energy/Moment of Clarity_ Crystal Owl Energy.png | Gain 1 Energy. Your next attack ignores all Exhaustion. |

### corruptedRabbit
Source: `dev/classes/boss/corruptedRabbit/corruptedRabbit.js`


**Combat (9 designs)**

| Card / ID | Rarity | Cost | Image reference | Effect |
|---|---|---:|---|---|
| Venomous Scratch (`venomousScratch`) | common | 1 | null | Deal 2 damage and apply 3 Leeching Poison. |
| Toxic Bite (`toxicBite`) | common | 1 | null | Apply 5 Leeching Poison. |
| Creeping Infection (`creepingInfection`) | common | 1 | null | Apply 4 Leeching Poison. |
| Infectious Wound (`infectiousWound`) | rare | 2 | null | Apply 8 Leeching Poison. |
| Parasitic Fang (`parasiticFang`) | rare | 2 | null | Deal 3 damage and apply 6 Leeching Poison. |
| Toxic Infestation (`toxicInfestation`) | rare | 2 | null | Apply 9 Leeching Poison. |
| Festering Infection (`festeringInfection`) | epic | 3 | null | Apply 12 Leeching Poison. |
| Parasitic Bloom (`parasiticBloom`) | epic | 3 | null | Apply 15 Leeching Poison. |
| Corrupted Venom (`corruptedVenom`) | legendary | 4 | null | Apply 20 Leeching Poison. |

**Energy (6 designs)**

| Card / ID | Rarity | Cost | Image reference | Effect |
|---|---|---:|---|---|
| Corrupted Energy (`corruptedEnergy`) | common | — | null | Gain 1 Energy. |
| Twisted Energy (`twistedEnergy`) | common | — | null | Gain 2 Energy. |
| Infectious Energy (`infectiousEnergy`) | rare | — | null | Gain 1 Energy and apply 1 Leeching Poison. |
| Parasitic Energy (`parasiticEnergy`) | rare | — | null | Gain 1 Energy. Your next combat card applies 2 additional Leeching Poison. |
| Festering Essence (`festeringEssence`) | epic | — | null | Gain 2 Energy and apply 3 Leeching Poison. |
| Ravenous Essence (`ravenousEssence`) | legendary | — | null | Gain 3 Energy. Your next combat card applies 5 additional Leeching Poison. |

### corruptedSpikyBeast
Source: `dev/classes/boss/corruptedSpikyBeast/corruptedSpikyBeast.js`


**Combat (9 designs)**

| Card / ID | Rarity | Cost | Image reference | Effect |
|---|---|---:|---|---|
| Spike Growth (`spikeGrowth`) | common | 1 | null | Gain 15 Spikes. |
| Barbed Strike (`barbedStrike`) | common | 1 | null | Deal 5 damage and gain 10 Spikes. |
| Jagged Claw (`jaggedClaw`) | common | 1 | null | Deal 10 damage. |
| Hardened Carapace (`hardenedCarapace`) | rare | 2 | null | Gain 35 Spikes. |
| Piercing Charge (`piercingCharge`) | rare | 2 | null | Deal 12 damage and gain 15 Spikes. |
| Corrupted Coating (`corruptedCoating`) | rare | 2 | null | Convert all Spikes into Corrupted Spikes. |
| Jagged Assault (`jaggedAssault`) | epic | 3 | null | Deal 20 damage and gain 20 Spikes. |
| Toxic Carapace (`toxicCarapace`) | epic | 3 | null | Gain 25 Spikes, then convert all Spikes into Corrupted Spikes. |
| Corrupted Evolution (`corruptedEvolution`) | legendary | 4 | null | Gain 50 Spikes, then convert all Spikes into Corrupted Spikes. |

**Energy (6 designs)**

| Card / ID | Rarity | Cost | Image reference | Effect |
|---|---|---:|---|---|
| Corrupted Energy (`corruptedEnergy`) | common | — | null | Gain 1 Energy. |
| Twisted Energy (`twistedEnergy`) | common | — | null | Gain 2 Energy. |
| Barbed Energy (`barbedEnergy`) | rare | — | null | Gain 1 Energy and 5 Spikes. |
| Jagged Energy (`jaggedEnergy`) | rare | — | null | Gain 1 Energy and 10 Spikes. |
| Hardened Essence (`hardenedEssence`) | epic | — | null | Gain 2 Energy and 15 Spikes. |
| Primal Carapace (`primalCarapace`) | legendary | — | null | Gain 3 Energy and 25 Spikes. |

### corruptedWolf
Source: `dev/classes/boss/corruptedWolf/corruptedWolf.js`


**Combat (9 designs)**

| Card / ID | Rarity | Cost | Image reference | Effect |
|---|---|---:|---|---|
| Corrupted Scratch (`corruptedScratch`) | common | 1 | null | Deal 3 damage and replicate a corrupted ability. |
| Hollow Bite (`hollowBite`) | common | 1 | null | Deal 5 damage and replicate a corrupted ability. |
| Empty Claw (`emptyClaw`) | common | 1 | null | Deal 4 damage and replicate a corrupted ability. |
| Twisted Fang (`twistedFang`) | rare | 2 | null | Deal 6 damage and replicate a corrupted ability. |
| Fractured Strike (`fracturedStrike`) | rare | 2 | null | Deal 8 damage and replicate a corrupted ability. |
| Corrupted Lunge (`corruptedLunge`) | rare | 2 | null | Deal 7 damage and replicate a corrupted ability. |
| Shattered Identity (`shatteredIdentity`) | epic | 3 | null | Deal 10 damage and replicate a corrupted ability. |
| Consuming Darkness (`consumingDarkness`) | epic | 3 | null | Deal 12 damage and replicate a corrupted ability. |
| Embodiment of Corruption (`embodimentOfCorruption`) | legendary | 4 | null | Deal 15 damage and replicate a corrupted ability. |

**Energy (6 designs)**

| Card / ID | Rarity | Cost | Image reference | Effect |
|---|---|---:|---|---|
| Corrupted Energy (`corruptedEnergy`) | common | — | null | Gain 1 Energy. |
| Twisted Energy (`twistedEnergy`) | common | — | null | Gain 2 Energy. |
| Fractured Energy (`fracturedEnergy`) | rare | — | null | Gain 1 Energy. Shift 10 percentage points from Common to Rare replication. |
| Unstable Energy (`unstableEnergy`) | rare | — | null | Gain 1 Energy. Shift 5 percentage points from Rare to Epic replication. |
| Distorted Essence (`distortedEssence`) | epic | — | null | Gain 2 Energy. Shift 15 percentage points from Common to Epic replication. |
| Essence of Corruption (`essenceOfCorruption`) | legendary | — | null | Gain 3 Energy. Shift 5 percentage points from Epic to Legendary replication. |

## Scope and workflow
The extracted inventory contains **116 distinct cards**, not 140. Physical deck copies do not require separate images. Do not invent additional cards to reach an earlier estimate.

1. Audit existing PNGs, dimensions and templates in the local repository; reuse completed accurate artwork.
2. Produce unique illustrations matching each card effect and corrupted creature. Use consistent framing, legible text and existing rarity conventions.
3. Export PNGs with exact case-sensitive filenames. Fill null image references in the corresponding catalog; use `assets/cards/boss/corrupted_<boss>/<combat or energy>/` as a proposed convention consistent with Bear.
4. Compare every name, cost, rarity and effect with catalog and resolver; report discrepancies to combat owner rather than silently changing mechanics.
5. Verify asset loading from actual combat entry point, enemy reveal, hover and minion reuse, including GitHub Pages relative paths. Avoid duplicate loads or rendering failures; preserve existing player artwork.

## Acceptance criteria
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

## Estimate
10 hours production; 3 hours integration and verification. This is an aggressive estimate; batch reusable formatting and audit existing assets first.
