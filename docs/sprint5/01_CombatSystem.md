# Complete Combat System, Turn Lifecycle, and Status Effect Integration

**Sprint:** 5 (December 7–11, 2026)  
**Owner:** @Renco-1034  
**Story points:** 23  
**Estimated effort:** 30 hours  
**Baseline:** `9fce30c`

## Objective
Deliver a complete, deterministic single-enemy combat lifecycle for all four playable classes, seven bosses and seven minions. Preserve existing card definitions and effects except where the approved Sprint 5 rules explicitly supersede them. This issue owns the rules engine; the combat interface issue owns presentation, the enemy AI issue owns strategic decisions, and adventure completion owns navigation and persistent results.

## Existing implementation and integration points
- `dev/combat/sketch.js`: `startBattle`, `createPathCombatEnemy`, `drawCard`, `performBossTurn`, `endRound`, `endTurn`, `returnToPathAfterCombat`. Currently enemy combat and energy are separate piles, enemy draws directly during its turn, player recycling happens on empty deck, minion damage is adjusted after resolution, and defeat text refers to a checkpoint. Replace these behaviors as specified below.
- `dev/combat/boss_testing/bossCatalog.js`: existing boss definitions, ability maps and lifecycle hooks; keep production and testing behavior consistent.
- `dev/classes/{bear,bunny,owl,wolf}/`: existing class definitions and ability functions. Rabbit is internally named `bunny`.
- `dev/classes/boss/`: seven boss definitions and effect modules; `dev/classes/minions/minionCatalog.js`: minion identity and boss association.
- `dev/deckBuilder/energyCards.js`, `deckBuilder.js`: energy definitions, ownership and deck validation. `dev/combat/abilityEffects.js`, `effects.js`, `card.js`, `pile.js`: presentation integration. `dev/combat/enemyAI.js`: coordinate legal actions with AI owner.

## 1. Encounter initialization
- Exactly one player and one enemy at any instant. Initialize a new encounter once; do not reset state on render or animation callbacks.
- Use the selected profile, selected class and valid equipped 40-card deck. Player deck: 10–30 combat, 10–30 energy, at least four distinct combat abilities, ownership and copy limits enforced by deck builder. Reject invalid deck rather than silently substituting cards.
- Player base maximum Sanity 100; restore current Sanity to current maximum after applying adventure maximum-Sanity modifiers. Start with zero armor and energy, clear encounter-only effects. Preserve adventure modifiers and permanent profile progression.
- Enemy deck: exactly 40 physical cards, 20 combat and 20 energy, expanded from catalog copy counts. Shuffle independently of player deck. Both start with seven cards, empty discard, 33 draw pile, zero energy and appropriate starting stats.
- Block input during initialization and initial shuffle; enable player phase only when ready. A shuffle callback must not initialize or deal twice.

## 2. Turn lifecycle
1. Player action phase: play any number of legal cards from hand, paying effective energy cost. Energy cards cost zero; no automatic mid-turn replenishment. Resolve one action at a time. Explicit card effects that request draws must be handled through the same conservation rules; confirm timing with team before enabling any extra draw behavior that conflicts with the seven-card hand rule.
2. Player discard phase: End Turn opens selection of any subset of remaining hand. Confirm discards selected cards; Skip retains all. Cancel returns to player action phase without changing cards or energy. Retained cards stay in hand. Winter Slumber ends combat actions and advances to discard selection.
3. Enemy action phase: AI uses only its own hand and public combat state. Play legal energy cards first, then at most one combat card. No arbitrary three-energy-card cap. If no legal attack, skip it. Reveal only played cards. A replicated or multi-hit effect is part of the original action, not another card play.
4. Enemy discard phase: AI may discard any unused cards and retain the rest. Do not reveal hidden cards to the player.
5. End-round effects: resolve all enemy-targeted periodic damage before player-targeted periodic damage. Check lethal after every effect; if enemy dies, stop and award victory without player ticks. If player dies, stop and award defeat. Resolve expiration and reset hooks once at their correct phase boundaries, not once per animation.
6. Reset both energy pools to zero; reset round-limited class effects. Merge each discard into its own remaining draw pile, independently shuffle even if draw pile was not empty, then replenish each retained hand to seven. Return to player phase.

## 3. Card conservation and legality
- Every physical card belongs to exactly one zone: draw pile, hand, resolving action, discard. Sum remains 40 per combatant; resolving card enters discard once. No card duplication, loss or cross-side transfer.
- Reject insufficient energy, invalid target, wrong phase, repeated clicks, stale callbacks and cards no longer in hand without consuming energy or changing state.
- Cost never below zero. Energy cannot become negative. No ordinary carryover between rounds. Keep effective cost and actual spend available to interface and achievement tracking.
- If no cards remain to draw, safely stop rather than loop. Replenish only missing slots. Example: retain three, discard four; next round draw four, not seven.
- Use deterministic RNG injection for shuffle and chance-based effects in tests.

## 4. Damage, healing and status integration
- Percentage damage bonuses and reductions combine additively: 100 base with +50%, +25%, -20% resolves to 155 before armor. Do not multiply independent percentage modifiers. Existing helpers multiply some modifiers; audit and unify them without double application. Preserve explicitly defined card-specific base damage and conditional bonuses.
- Armor persists until absorbed or encounter ends; ordinary damage consumes armor before Sanity, except explicitly armor-piercing effects. Sanity stays within [0,maxSanity], armor and damage nonnegative. Report actual Sanity damage separately from armor absorbed and overkill.
- Healing respects Withering, Greed, healing reductions and max Sanity. Track actual restoration separately from attempted healing. Apply armor generation modifiers only when generating armor. Preserve purification triggers even if healing occurs at full Sanity where specified.
- Keep next-attack bonuses/reductions, round-limited effects, persistent stacks and adventure modifiers distinct. Consume one-shot modifiers only at the applicable action. Expose effect owner, stacks/value, duration, source and expiration to interface.
- Apply adventure outgoing damage, healing, armor generation and maximum-Sanity modifiers throughout the encounter; additive stacking. Ordinary event buff +100%, dangerous +200%, curse -25%. No incoming damage adventure modifier. Clear only on adventure termination, not between encounters.
- Coordinate precise flat-bonus ordering, rounding boundary and source-attributed leech scaling with AI/pathing owners before implementation; these details are not fully settled by the approved design. Do not silently change card balance.

## 5. Playable class integration
### Bear
All 15 combat abilities cost one energy. Preserve Swipe (8), Bite (12), Thick Hide (+8 armor), Roar (-25% next enemy attack), Claw (6 +3 Bleed), Bear Hug (10 and -5 next enemy attack), Honey Feast (+8 Sanity), Charge (12 and +5 next attack), Maul (16, +8 if bleeding), Lacerate (10 +6 Bleed), Primal Fury (+50% next two attacks), Winter Slumber (20 healing, 12 armor, ends combat phase), Unbreakable (25 armor, 25% damage reduction for one round), Counter Claw (12 armor, armed 20 counter damage), Crushing Claws (35 plus remaining triangular Bleed damage, clears Bleed). Bleed ticks current stacks then decreases by one. Counter damage and multi-part effects must respect lethal checks and must not recursively counter.
### Owl
Insight is additive, persists across rounds and is uncapped. Two-cost attacks neither benefit nor consume; three-cost damaging attacks benefit/consume at Insight <=100%; four-cost and higher damaging attacks benefit/consume at any Insight. Perfect Foresight adds 100 Insight when below 100 and preserves the next eligible consumption. Integrate Razor Feathers, Wing Gust, Piercing Quill, Patient Hunter, Feather Volley, Sharpened Plumage, Silent Pursuit, Feather Barrage, Descending Strike, Predatory Vision, Heightened Senses, Calculated Assault, Fatal Descent, Midnight Hunt and Perfect Foresight. Use existing ability functions for base values and conditional thresholds; test exactly 100 and above 100 separately.
### Rabbit (bunny)
Combo increases for each successfully played energy or combat card and resets at round end. Effective discounted cost is clamped to zero. Eligible zero-cost overcharge consumes remaining energy as defined by the card. Poison adds stacks and marks refresh; existing `bunnyEndRound` clears unrefreshed poison before ticking and resets refresh flag. Keep separate from boss Leeching Poison. Integrate Quick Strike, Toxic Scratch, Venom Strike, Double Kick, Toxic Slash, Deep Cut, Infectious Wound, Blade Dance, Venomous Ambush, Rapid Reflexes, Virulent Strike, Blood Remedy, Relentless Assault, Toxic Overload and Venom Execution. Multi-hit attacks check lethal between hits; do not count copies as cards played.
### Wolf
Packmate chance is additive. Each full 100% guarantees one copy; remainder is probability of one additional copy. 250% means two guaranteed copies and 50% chance of a third. Resolve original and eligible replicated effects at full strength with applicable packmate bonus. No recursive replication or additional card cost. Energy generation must occur before spending energy; use existing `wolfReplicateEnergy` hook. Reset chance and packmate damage at round end. Integrate Fang Strike, Swift Fang, Pack Formation, Savage Claw, Pack Bond, Rallying Howl, Coordinated Strike, Hunting Grounds, Flanking Attack, Predatory Instinct, Pack Tactics, Unwavering Loyalty, Alpha's Command, Call of the Wild and Moonlit Hunt.

## 6. Enemy identities and lifecycle hooks
| Boss ID | Max Sanity | Minion | Core mechanics |
|---|---:|---|---|
| corruptedBear | 500 | Hollowclaw | Decay, healing/armor reduction, no self-healing or armor |
| corruptedOwl | 350 | Duskwatch | Exhaustion, temporary/pending Exhaustion, armor piercing, no Insight |
| corruptedDeer | 400 | Withered Fawn | Withering, corrupted healing, no armor |
| corruptedSpikyBeast | 500 | Thornback | Persistent Spikes, per-phase absorption, Corruption, purification |
| corruptedBird | 250 | Blighted Songbird | Flight, Greed, healing threshold |
| corruptedRabbit | 600 | Shadowfoot | Leeching Poison, actual-damage healing |
| corruptedWolf | 750 | Duskfang | Inherited boss abilities, rarity selection, Instability |

- Bear: Decay persists; tick using existing resolver. Honor healing reduction duration, pending draws and next-attack/armor modifiers; no self-healing or armor.
- Owl: pending Exhaustion applies at appropriate boundary, temporary Exhaustion resets, ignore-Exhaustion flag consumed once. Exhaustion reduces damage without making it negative. Preserve existing recovery effects.
- Deer: offensive corrupted healing damages player; self-healing damages Deer unless self-Withering enables healing. Player Withering blocks healing for next applicable combat phase, nonstacking. Energy cards do not apply Withering.
- Spiky Beast: persistent Spikes provide limited absorption per opposing phase; reset allowance, not permanent stacks. Corrupted spikes transfer Corruption on attack. Existing Corruption formula is 1 + stacks/500. Purification clears ordinary spikes, allowance and untransferred corrupted spikes; already transferred Corruption persists. Coordinate additive modifier integration.
- Bird: Flight blocks direct damage, not periodic damage; expires after applicable opposing phase. Greed blocks healing/flight and is nonstacking. Healing above 50% triggers Greed; exactly 50% does not. Energy cannot activate Flight or remove Greed. Honor attack restrictions.
- Rabbit: Leeching Poison uses actual Sanity loss for healing, then halves stacks (floor) in current source even if refreshed. Earlier design described halving if not refreshed; confirm intended refresh behavior before changing resolver. Healing restrictions apply to source. Do not treat as player poison.
- Wolf: one native combat action plus eligible inherited ability from six other bosses, rarity weights from catalog, no recursion. Instability 0 allows both, 1 native only, 2 neither. Epic/legendary penalties and inherited Flight, Greed, Spikes, Withering and Leeching Poison must expire/resolve using correct hooks. Preserve existing selection weights and test each inherited family.

## 7. Minion rules (supersede Sprint 4 stats)
All seven minions have 150 maximum and starting Sanity, regardless of adventure modifiers. Each uses its corresponding boss's complete 40-card deck, card art, effects and AI; unique minion name/portrait remain. No mixed player decks. Incomplete Corruption is a permanent, nonremovable, nonstacking encounter modifier selected once at 25%, 50% or 75% effectiveness (equal probabilities). Scale direct damage, periodic damage and healing once before ordinary modifiers; do not scale energy, costs, stack application, durations, thresholds, armor, spikes or Flight. Remove the old post-resolution 65% multiplier. Store source attribution for periodic effects and avoid scaling inherited damage twice. Example: 20 base damage at 50% effectiveness is 10 before other modifiers and armor; 8 armor leaves 2 Sanity damage. Expose effectiveness to interface. Never reroll during encounter or when opening settings.

## 8. Energy cards and achievements
Use the complete universal energy catalog, six starting and twenty unlockable cards. Apply secondary effects once per successful play (or explicit Wolf replication). Starting effects: Basic +1, Double +2, Vital +1 and 2 heal, Recovery +1 and 5 heal, Fierce +1 and 5 next damage, Protective +2 and -8 next enemy attack. Verify each against catalog; use catalog IDs rather than display-name matching. Boss energy effects use their own catalog and hooks. Emit actual damage/healing/armor/energy, applied stacks, effective costs, successful card plays, Insight consumption and resolved replications to achievement owner; do not award achievements directly in test mode. Prevent duplicate events from render/animation callbacks.

## 9. Results and cross-system integration
Check lethal immediately after each effect, including multi-hit, counter, periodic and self-damage. Stop all later actions on terminal result. Enemy defeat advances path; territory boss defeat completes adventure. Player defeat ends entire adventure, no checkpoint or retry. Coordinate with adventure owner for exactly-once result and main menu navigation. Permanent unlocks already earned survive defeat, restart or abandonment. Settings overlay pauses actions and prevents input; cancel preserves state, confirmed restart/abandon invalidates pending callbacks. Never let stale enemy animation affect a new encounter. Keep tutorial and test mode usable without awarding real progression.

## 10. Acceptance tests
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

## 11. Work breakdown
| Task | Hours |
|---|---:|
| Initialization, phase management, Sanity reset, shuffle and draw | 8 |
| Player restrictions, discard popup, retention, skip and confirm | 8 |
| Enemy restrictions, energy reveal and attack sequence | 7 |
| Round recycling, replenishment and energy reset | 4 |
| Automated tests | 3 |
| Total | 30 |

## Definition of done
All acceptance tests pass, no missing card handlers, no known critical gameplay defects, no duplicated lifecycle events. Add automated non-GUI tests and contribute to the sprint-wide measured 90% coverage requirement; report actual coverage rather than claiming it from test count. Fix applicable style errors, coordinate interface/AI/pathing/achievement integration, commit and push, and record tested commit. Any unresolved rules noted above must be agreed with team before implementation, not silently treated as new scope.
