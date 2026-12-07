# Whimsy & Woe — Sprint 5 Gameplay Specification

**December 7–11, 2026 | Team 03 | Baseline `9fce30c`**

Companion to [official sprint plan](../project/Sprint5Plan.md). This consolidated reference preserves the approved issue specifications; it does not expand sprint scope. The issue-specific documents remain authoritative for acceptance criteria and implementation details. Existing-source descriptions are baseline observations, not claims that features are complete. Proposed conventions and unresolved decisions remain explicitly provisional.

## Shared gameplay invariants

- One player and one enemy; 40 physical cards per deck; seven-card hands. Player deck has 10–30 combat and 10–30 energy cards and at least four distinct combat abilities. Enemy deck has 20 of each type.
- Player may play multiple affordable cards; enemy plays energy first and at most one combat card. Retain or discard unused cards. Resolve enemy periodic damage before player periodic damage; stop immediately at lethal. Reset energy, recycle and shuffle discard into draw piles, replenish hands to seven each round.
- Base player Sanity 100; restore to modified maximum at encounter start. Armor and encounter effects clear between encounters; adventure modifiers persist until run termination.
- Each territory is a separate adventure. Boss victory completes it; defeat, fatal event or abandonment ends it without completion. No checkpoint retry or active-run resume. Permanent rewards survive termination.
- Minions have 150 Sanity, corresponding boss decks and fixed 25/50/75% Incomplete Corruption per encounter. Scale damage and healing once, not energy or status stacks.
- Four starting territories, two advanced territories, then final Wolf territory. Distinct boss victories gate progression. All four classes available initially.
- 53 achievements, 44 unlockable cards, 86 player card designs, 116 boss card designs. Twenty completed territory runs is a balance target, not an automatic reward trigger.

## Navigation and ownership

- [#39 — Complete Combat System, Turn Lifecycle, and Status Effect Integration](sprint5/01_CombatSystem.md)
- [#40 — Complete Combat Interface, Dynamic Status Displays, and Effect Tooltips](sprint5/02_CombatInterface.md)
- [#41 — Implement Strategic Enemy AI, Unique Boss Behavior, and Minion Combat Decks](sprint5/03_EnemyAI.md)
- [#42 — Complete Adventure Pathing, Territory Progression, and Risk Events](sprint5/04_AdventurePathing.md)
- [#43 — Implement Adventure Completion, Defeat, Abandonment, and Result Screens](sprint5/05_AdventureCompletion.md)
- [#44 — Implement Achievements, Card Unlocks, and Permanent Profile Progression](sprint5/06_Achievements.md)
- [#45 — Implement Settings, Audio Controls, Brightness, and In-Adventure Controls](sprint5/07_Settings.md)
- [#46 — Implement Seven Unique Boss Soundtracks and Music Transitions](sprint5/08_BossSoundtracks.md)
- [#47 — Create and Integrate Boss Combat and Energy Card Artwork](sprint5/09_BossCardArtwork.md)

## Cross-system decisions still requiring coordination

Do not silently resolve flat damage bonus ordering, fractional rounding, explicit extra-draw timing, leech source attribution and scaling, boss Rabbit poison refresh/decay discrepancy, event attribute selection, Owl Heavy Energy printed/effective cost or single-attack multi-hit semantics. Consult the relevant owners and record agreed interpretations without expanding committed scope. Actual artwork availability requires local PNG inspection; the baseline archive excluded binary assets.


---

## #39 — Complete Combat System, Turn Lifecycle, and Status Effect Integration

[Full issue specification](sprint5/01_CombatSystem.md)


**Sprint:** 5 (December 7–11, 2026)  
**Owner:** @Renco-1034  
**Story points:** 23  
**Estimated effort:** 30 hours  
**Baseline:** `9fce30c`

### Objective
Deliver a complete, deterministic single-enemy combat lifecycle for all four playable classes, seven bosses and seven minions. Preserve existing card definitions and effects except where the approved Sprint 5 rules explicitly supersede them. This issue owns the rules engine; the combat interface issue owns presentation, the enemy AI issue owns strategic decisions, and adventure completion owns navigation and persistent results.

### Existing implementation and integration points
- `dev/combat/sketch.js`: `startBattle`, `createPathCombatEnemy`, `drawCard`, `performBossTurn`, `endRound`, `endTurn`, `returnToPathAfterCombat`. Currently enemy combat and energy are separate piles, enemy draws directly during its turn, player recycling happens on empty deck, minion damage is adjusted after resolution, and defeat text refers to a checkpoint. Replace these behaviors as specified below.
- `dev/combat/boss_testing/bossCatalog.js`: existing boss definitions, ability maps and lifecycle hooks; keep production and testing behavior consistent.
- `dev/classes/{bear,bunny,owl,wolf}/`: existing class definitions and ability functions. Rabbit is internally named `bunny`.
- `dev/classes/boss/`: seven boss definitions and effect modules; `dev/classes/minions/minionCatalog.js`: minion identity and boss association.
- `dev/deckBuilder/energyCards.js`, `deckBuilder.js`: energy definitions, ownership and deck validation. `dev/combat/abilityEffects.js`, `effects.js`, `card.js`, `pile.js`: presentation integration. `dev/combat/enemyAI.js`: coordinate legal actions with AI owner.

### 1. Encounter initialization
- Exactly one player and one enemy at any instant. Initialize a new encounter once; do not reset state on render or animation callbacks.
- Use the selected profile, selected class and valid equipped 40-card deck. Player deck: 10–30 combat, 10–30 energy, at least four distinct combat abilities, ownership and copy limits enforced by deck builder. Reject invalid deck rather than silently substituting cards.
- Player base maximum Sanity 100; restore current Sanity to current maximum after applying adventure maximum-Sanity modifiers. Start with zero armor and energy, clear encounter-only effects. Preserve adventure modifiers and permanent profile progression.
- Enemy deck: exactly 40 physical cards, 20 combat and 20 energy, expanded from catalog copy counts. Shuffle independently of player deck. Both start with seven cards, empty discard, 33 draw pile, zero energy and appropriate starting stats.
- Block input during initialization and initial shuffle; enable player phase only when ready. A shuffle callback must not initialize or deal twice.

### 2. Turn lifecycle
1. Player action phase: play any number of legal cards from hand, paying effective energy cost. Energy cards cost zero; no automatic mid-turn replenishment. Resolve one action at a time. Explicit card effects that request draws must be handled through the same conservation rules; confirm timing with team before enabling any extra draw behavior that conflicts with the seven-card hand rule.
2. Player discard phase: End Turn opens selection of any subset of remaining hand. Confirm discards selected cards; Skip retains all. Cancel returns to player action phase without changing cards or energy. Retained cards stay in hand. Winter Slumber ends combat actions and advances to discard selection.
3. Enemy action phase: AI uses only its own hand and public combat state. Play legal energy cards first, then at most one combat card. No arbitrary three-energy-card cap. If no legal attack, skip it. Reveal only played cards. A replicated or multi-hit effect is part of the original action, not another card play.
4. Enemy discard phase: AI may discard any unused cards and retain the rest. Do not reveal hidden cards to the player.
5. End-round effects: resolve all enemy-targeted periodic damage before player-targeted periodic damage. Check lethal after every effect; if enemy dies, stop and award victory without player ticks. If player dies, stop and award defeat. Resolve expiration and reset hooks once at their correct phase boundaries, not once per animation.
6. Reset both energy pools to zero; reset round-limited class effects. Merge each discard into its own remaining draw pile, independently shuffle even if draw pile was not empty, then replenish each retained hand to seven. Return to player phase.

### 3. Card conservation and legality
- Every physical card belongs to exactly one zone: draw pile, hand, resolving action, discard. Sum remains 40 per combatant; resolving card enters discard once. No card duplication, loss or cross-side transfer.
- Reject insufficient energy, invalid target, wrong phase, repeated clicks, stale callbacks and cards no longer in hand without consuming energy or changing state.
- Cost never below zero. Energy cannot become negative. No ordinary carryover between rounds. Keep effective cost and actual spend available to interface and achievement tracking.
- If no cards remain to draw, safely stop rather than loop. Replenish only missing slots. Example: retain three, discard four; next round draw four, not seven.
- Use deterministic RNG injection for shuffle and chance-based effects in tests.

### 4. Damage, healing and status integration
- Percentage damage bonuses and reductions combine additively: 100 base with +50%, +25%, -20% resolves to 155 before armor. Do not multiply independent percentage modifiers. Existing helpers multiply some modifiers; audit and unify them without double application. Preserve explicitly defined card-specific base damage and conditional bonuses.
- Armor persists until absorbed or encounter ends; ordinary damage consumes armor before Sanity, except explicitly armor-piercing effects. Sanity stays within [0,maxSanity], armor and damage nonnegative. Report actual Sanity damage separately from armor absorbed and overkill.
- Healing respects Withering, Greed, healing reductions and max Sanity. Track actual restoration separately from attempted healing. Apply armor generation modifiers only when generating armor. Preserve purification triggers even if healing occurs at full Sanity where specified.
- Keep next-attack bonuses/reductions, round-limited effects, persistent stacks and adventure modifiers distinct. Consume one-shot modifiers only at the applicable action. Expose effect owner, stacks/value, duration, source and expiration to interface.
- Apply adventure outgoing damage, healing, armor generation and maximum-Sanity modifiers throughout the encounter; additive stacking. Ordinary event buff +100%, dangerous +200%, curse -25%. No incoming damage adventure modifier. Clear only on adventure termination, not between encounters.
- Coordinate precise flat-bonus ordering, rounding boundary and source-attributed leech scaling with AI/pathing owners before implementation; these details are not fully settled by the approved design. Do not silently change card balance.

### 5. Playable class integration
#### Bear
All 15 combat abilities cost one energy. Preserve Swipe (8), Bite (12), Thick Hide (+8 armor), Roar (-25% next enemy attack), Claw (6 +3 Bleed), Bear Hug (10 and -5 next enemy attack), Honey Feast (+8 Sanity), Charge (12 and +5 next attack), Maul (16, +8 if bleeding), Lacerate (10 +6 Bleed), Primal Fury (+50% next two attacks), Winter Slumber (20 healing, 12 armor, ends combat phase), Unbreakable (25 armor, 25% damage reduction for one round), Counter Claw (12 armor, armed 20 counter damage), Crushing Claws (35 plus remaining triangular Bleed damage, clears Bleed). Bleed ticks current stacks then decreases by one. Counter damage and multi-part effects must respect lethal checks and must not recursively counter.
#### Owl
Insight is additive, persists across rounds and is uncapped. Two-cost attacks neither benefit nor consume; three-cost damaging attacks benefit/consume at Insight <=100%; four-cost and higher damaging attacks benefit/consume at any Insight. Perfect Foresight adds 100 Insight when below 100 and preserves the next eligible consumption. Integrate Razor Feathers, Wing Gust, Piercing Quill, Patient Hunter, Feather Volley, Sharpened Plumage, Silent Pursuit, Feather Barrage, Descending Strike, Predatory Vision, Heightened Senses, Calculated Assault, Fatal Descent, Midnight Hunt and Perfect Foresight. Use existing ability functions for base values and conditional thresholds; test exactly 100 and above 100 separately.
#### Rabbit (bunny)
Combo increases for each successfully played energy or combat card and resets at round end. Effective discounted cost is clamped to zero. Eligible zero-cost overcharge consumes remaining energy as defined by the card. Poison adds stacks and marks refresh; existing `bunnyEndRound` clears unrefreshed poison before ticking and resets refresh flag. Keep separate from boss Leeching Poison. Integrate Quick Strike, Toxic Scratch, Venom Strike, Double Kick, Toxic Slash, Deep Cut, Infectious Wound, Blade Dance, Venomous Ambush, Rapid Reflexes, Virulent Strike, Blood Remedy, Relentless Assault, Toxic Overload and Venom Execution. Multi-hit attacks check lethal between hits; do not count copies as cards played.
#### Wolf
Packmate chance is additive. Each full 100% guarantees one copy; remainder is probability of one additional copy. 250% means two guaranteed copies and 50% chance of a third. Resolve original and eligible replicated effects at full strength with applicable packmate bonus. No recursive replication or additional card cost. Energy generation must occur before spending energy; use existing `wolfReplicateEnergy` hook. Reset chance and packmate damage at round end. Integrate Fang Strike, Swift Fang, Pack Formation, Savage Claw, Pack Bond, Rallying Howl, Coordinated Strike, Hunting Grounds, Flanking Attack, Predatory Instinct, Pack Tactics, Unwavering Loyalty, Alpha's Command, Call of the Wild and Moonlit Hunt.

### 6. Enemy identities and lifecycle hooks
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

### 7. Minion rules (supersede Sprint 4 stats)
All seven minions have 150 maximum and starting Sanity, regardless of adventure modifiers. Each uses its corresponding boss's complete 40-card deck, card art, effects and AI; unique minion name/portrait remain. No mixed player decks. Incomplete Corruption is a permanent, nonremovable, nonstacking encounter modifier selected once at 25%, 50% or 75% effectiveness (equal probabilities). Scale direct damage, periodic damage and healing once before ordinary modifiers; do not scale energy, costs, stack application, durations, thresholds, armor, spikes or Flight. Remove the old post-resolution 65% multiplier. Store source attribution for periodic effects and avoid scaling inherited damage twice. Example: 20 base damage at 50% effectiveness is 10 before other modifiers and armor; 8 armor leaves 2 Sanity damage. Expose effectiveness to interface. Never reroll during encounter or when opening settings.

### 8. Energy cards and achievements
Use the complete universal energy catalog, six starting and twenty unlockable cards. Apply secondary effects once per successful play (or explicit Wolf replication). Starting effects: Basic +1, Double +2, Vital +1 and 2 heal, Recovery +1 and 5 heal, Fierce +1 and 5 next damage, Protective +2 and -8 next enemy attack. Verify each against catalog; use catalog IDs rather than display-name matching. Boss energy effects use their own catalog and hooks. Emit actual damage/healing/armor/energy, applied stacks, effective costs, successful card plays, Insight consumption and resolved replications to achievement owner; do not award achievements directly in test mode. Prevent duplicate events from render/animation callbacks.

### 9. Results and cross-system integration
Check lethal immediately after each effect, including multi-hit, counter, periodic and self-damage. Stop all later actions on terminal result. Enemy defeat advances path; territory boss defeat completes adventure. Player defeat ends entire adventure, no checkpoint or retry. Coordinate with adventure owner for exactly-once result and main menu navigation. Permanent unlocks already earned survive defeat, restart or abandonment. Settings overlay pauses actions and prevents input; cancel preserves state, confirmed restart/abandon invalidates pending callbacks. Never let stale enemy animation affect a new encounter. Keep tutorial and test mode usable without awarding real progression.


---

## #40 — Complete Combat Interface, Dynamic Status Displays, and Effect Tooltips

[Full issue specification](sprint5/02_CombatInterface.md)


**Sprint:** 5 (December 7–11, 2026)  
**Owner:** @Renco-1034  
**Story points:** 7  
**Estimated effort:** 15 hours  
**Dependency:** #39 (Combat System)  
**Baseline:** `9fce30c`

### Objective
Make the actual combat state understandable throughout every encounter with all four playable classes, seven bosses and seven minions. Preserve the existing magical theme, card art, cursor, animations and 1000 × 650 canvas. This issue owns presentation and input feedback, not new card mechanics or AI strategy. Use the authoritative combat engine state rather than maintaining a second set of gameplay values.

### Existing source and integration
- `dev/combat/sketch.js`: `drawInfoPanel` currently displays a card name under a Class heading; `drawEnergyMeter` displays player energy; `drawArmor` handles armor; `drawTurnText` handles turn text. `getBuffRows` lists player Insight, Packmate, Charged and Fury. `getNerfRows` lists enemy Bleed, Poison, Weakened and Blunted. `drawStatusPanels` places expanding boxes side by side and the battle log below. `drawStatusBox` uses content-dependent width and 30-pixel rows. `drawBattleLog` places newest entries at the bottom. Extend or replace these presentation functions without duplicating the engine.
- `dev/combat/playersanity.js`: existing bar animates `displaySanity` but already prints actual `sanity / maxSanity`. Preserve that distinction and extend equivalent behavior to enemies.
- `dev/combat/card.js`, `abilityEffects.js`, `effects.js`, `pile.js`, `button.js`, `cursor.js`: preserve card interaction, effects and controls. Keep `dev/combat/boss_testing/sketch.js` compatible with shared presentation where applicable.
- Use the class and boss catalogs and `dev/deckBuilder/energyCards.js` for card metadata. Coordinate status snapshots, phase transitions and actual resolution events with #39.

### 1. Combatant statistics
Both combatants must have clearly associated name, current/max Sanity, current Energy and Armor. Show actual numerical values immediately after resolution; animated bars may interpolate independently. Show zero armor and energy explicitly or with an unambiguous zero indicator. Max Sanity must reflect adventure modifiers, not a hardcoded 100. Minions always display 150 maximum; bosses use their catalog values. Do not clamp a displayed energy value to a visual meter limit if the engine allows more. Distinguish actual damage, absorbed armor, and actual healing in feedback; never show overheal as restored Sanity. Preserve red/green flashes and existing animations without delaying authoritative values.

### 2. Phase and card interaction
Show initialization/shuffle, player action, discard selection, enemy action, enemy discard, round resolution and terminal result as distinct phases. End Turn opens discard selection; selected cards have an unmistakable highlight, with Confirm, Skip and Cancel controls. Skip retains all; Cancel returns to action phase unchanged. Display retained hand and replenishment accurately. Disable illegal actions while resolving, during enemy turns, during settings overlay and after terminal results. Show effective energy cost including Rabbit discounts; zero-cost cards must be identifiable. Unaffordable cards remain inspectable with clear feedback. Enemy plays reveal the actual energy cards followed by at most one combat card; multi-hit and replication are effects of that card, not additional card plays. Never reveal enemy unplayed cards, discard identities or draw order. Public hand/pile counts may be displayed if space permits.

### 3. Status presentation contract
Provide compact, distinguishable status indicators for both combatants, grouped by owner and effect category. Each active effect has a name/icon, value or stack count, and hover description. Include duration in rounds, phases, remaining attacks, or persistent scope as appropriate; do not label every duration as turns. Separate permanent encounter stacks from temporary modifiers and adventure-wide effects. Show pending effects distinctly from active effects. Remove expired/consumed effects immediately, update values without duplicate icons, and allow multiple simultaneous effects. Do not rely on color alone. A shared read-only status descriptor may contain owner, effect ID, label, value, duration, source and description; exact implementation is flexible. Rendering and hovering must never consume effects, advance RNG, trigger achievements or mutate combat state.

### 4. Playable class status inventory
| Class | Required indicators and descriptions |
|---|---|
| Bear | Armor, Bleed on target (current stacks and next tick; decreases by one after tick), Charged flat next-attack bonus, Fury remaining attacks (+50% each), Roar percentage reduction, Bear Hug flat reduction, Unbreakable one-round reduction, Counter Claw armed counter and damage, Winter Slumber action-phase termination feedback. |
| Owl | Insight percentage, persistence and eligibility: 2-cost attacks do not benefit or consume; 3-cost damaging attacks eligible at <=100%; 4+ eligible at any value. Perfect Foresight preservation flag; Descending Strike next enemy attack reduction. Do not promise that every next attack consumes Insight. |
| Rabbit (bunny) | Combo count, effective cost discount, eligible overcharge and energy consumed, Poison stacks and refresh state. Explain that unrefreshed player poison clears before its round-end tick under current resolver. Distinguish player Poison from boss Leeching Poison. |
| Wolf | Packmate chance, guaranteed copies and remainder probability, packmate damage bonus, round reset. At 250%, show two guaranteed copies plus 50% chance of another. Show resolved copies in feedback without representing them as extra cards. |

### 5. Boss and minion status inventory
| Enemy family | Required indicators and descriptions |
|---|---|
| Corrupted Bear / Hollowclaw | Decay persistent stacks and damage, healing reduction and remaining duration, armor-generation reduction, next-attack modifiers and pending draw effects where active. No self-healing/armor. |
| Corrupted Owl / Duskwatch | Exhaustion, pending and temporary Exhaustion, bypass flag, applicable damage reductions and armor piercing feedback. No Insight. |
| Corrupted Deer / Withered Fawn | Withering on correct owner, next applicable combat phase, nonstacking; player healing blocked, Deer self-healing enabled while self-Withered; corrupted healing damage otherwise. |
| Corrupted Spiky Beast / Thornback | Persistent Spikes, remaining absorption allowance for phase, untransferred corrupted spikes, transferred Corruption on target. Explain purification and distinguish persistent stacks from depleted allowance. |
| Corrupted Bird / Blighted Songbird | Flight active/expiration, direct damage immunity, attack restriction, Greed healing/flight prohibition, healing threshold above 50%. Do not show immunity to periodic damage if engine permits it. |
| Corrupted Rabbit / Shadowfoot | Leeching Poison stacks, next tick and actual-Sanity-loss healing; distinguish from player poison. Use final #39 refresh/halving decision, not an independent UI rule. |
| Corrupted Wolf / Duskfang | Instability (0 native + inherited, 1 native only, 2 neither), inherited ability name/source and rarity when revealed, inherited statuses on correct owner with actual expiration; no recursive replication. |

Every minion displays Incomplete Corruption at 25%, 50% or 75%, fixed for encounter. Tooltip explains scaling of direct damage, periodic damage and healing, not energy, costs, stacks, durations, thresholds, armor, Spikes or Flight. Do not reroll on hover or render. Show effective damage/healing where determinable; label conditional values rather than promising exact results for random or state-dependent attacks. Use the same boss card art for minions and their unique creature identity.

### 6. Universal energy and adventure modifiers
Show energy generation and secondary effects for all 26 universal energy definitions, including six starting cards (Basic +1, Double +2, Vital +1 and 2 heal, Recovery +1 and 5 heal, Fierce +1 and 5 next damage, Protective +2 and -8 next enemy attack). Use catalog metadata for the twenty unlockable cards and all boss energy cards; audit every effect that creates a persistent or temporary status. Instant effects need feedback, not permanent icons. Wolf energy replication must display actual resolved effects.

Show adventure modifiers separately from encounter statuses: maximum Sanity, outgoing damage, healing effectiveness and armor generation. Ordinary buff +100%, dangerous buff +200%, curse -25%; additive and persistent for remaining adventure. Show net value and individual contributions on hover. Two dangerous buffs to same attribute = 500% base; two curses = 50% base; ordinary buff plus curse = 175% base. No incoming damage adventure modifier. Preserve across encounters; clear on new adventure. Enemy maximum Sanity is independent of player modifiers.

### 7. Tooltips and battle log
Hover card displays name, class/family, card type, base/effective cost, description, conditional requirements and relevant status interactions. Use existing card data; do not duplicate numerical definitions in renderer. Hover status displays owner, effect, value, trigger, expiration and restrictions. Clamp tooltip bounds to canvas, wrap long text and avoid obscuring critical controls; hide stale tooltip when target disappears or phase changes. Keep hover available for unaffordable cards. Log successful card plays, energy changes, damage/healing/armor, status applications/expiration, replications, periodic ticks, discards (without revealing hidden enemy identities), phase transitions and terminal result. Use actual engine events once, not per frame. Bound log size and wrap/scroll long entries. Distinguish damage from armor absorption and prevented effects.

### 8. Layout and integration
Keep 1000 × 650 canvas and existing visual identity. Place compact status groups near corresponding combatants; exact positions and icon art are implementation choices. Handle worst-case simultaneous statuses using wrapping, bounded panels or inspectable overflow, not off-canvas text. Keep hand, enemy portrait, Sanity bars, End Turn, discard controls and settings reachable. Test long names and high stack counts. Preserve cursor and drag behavior; hover must not intercept valid card drops. Settings overlay must take input priority and remain readable across brightness range; closing it restores current phase and values. Result screen takes priority over combat controls; coordinate with adventure completion owner. Test mode and tutorial must remain usable and not award progression.

### Open implementation details
Icon artwork, precise panel placement and overflow design are intentionally left to the developer within the layout constraints. Damage rounding, flat modifier ordering and Leeching Poison refresh behavior follow the final combat-engine decision in #39; do not invent alternate UI semantics. The source archive excludes binary artwork, so visual asset availability must be checked locally.

---

## #41 — Implement Strategic Enemy AI, Unique Boss Behavior, and Minion Combat Decks

[Full issue specification](sprint5/03_EnemyAI.md)


**Sprint 5 | Julian (JuJulaw) | 8 story points | 15 estimated hours**

### Objective and dependencies
Replace random attack/heal selection with legal, state-aware card decisions for all seven bosses and their corresponding minions. Coordinate with #39 (combat lifecycle) and #40 (interface). AI chooses actions; the shared combat engine validates, spends, resolves, reveals and discards cards. Do not duplicate ability implementations or create a separate combat engine.

Baseline: commit `9fce30c`. `dev/combat/enemyAI.js` currently chooses attack/heal using a health threshold and random chance. `performBossTurn` in `dev/combat/sketch.js` draws from separate combat and energy piles and plays up to three energy cards. Replace that selection flow with the persistent hand defined below. `dev/combat/boss_testing/bossCatalog.js` supplies boss definitions and lifecycle hooks. Keep the boss test harness usable. The existing minion catalog is superseded by the rules below.

### Shared decision contract
- Exactly one opponent, 40 physical cards (20 combat, 20 energy), seven-card hand, zero ordinary carried energy, at most one native combat card per enemy turn. A healing/setup card counts as that combat card. Wolf inherited effects are not extra card plays.
- Start encounter with shuffled deck and seven cards. Never choose from draw pile, discard or player's hidden hand. No mid-turn draws except explicit card effects agreed with combat owner. At round end recycle each side's discard into its draw pile, shuffle, refill retained hand to seven. Preserve card conservation.
- Read current Sanity/max, armor, energy, hand, status stacks, pending modifiers, visible opponent stats and phase. Reject illegal actions, including conditional thresholds, Flight/Greed/Instability restrictions, unaffordable cards and missing handlers. Do not peek at future RNG or player hidden cards.
- Evaluate legal energy sequences and affordable combat candidates. Prefer a guaranteed immediate lethal sequence when available, accounting for armor, piercing, Flight, reductions and actual minion effectiveness. Do not assume a random inherited attack will be lethal. Otherwise choose useful damage, setup, survival or disruption based on boss identity. Avoid self-lethal healing and wasted modifiers. Reevaluate after every energy action; stop immediately on terminal result.
- Energy cards are played before the native combat card. Use only cards in hand; generate sufficient energy and useful secondary effects, not arbitrary three-card limit. Avoid spending excess energy with no benefit. If no legal combat is affordable, retain useful cards and discard selected low-value cards to improve next round. Keep enough energy sources to support retained attacks. Never fabricate energy or discard the whole hand by default.
- Selection should be testable with injected RNG and deterministic tie-breaking. A simple bounded search or scoring policy is acceptable; no machine learning or exhaustive long-horizon solver required. Exact weights and tie-breaks are implementation choices, not balance changes. Do not mutate live state during evaluation; only actual execution invokes effects and consumes RNG.
- Reveal only played cards and resolved inherited ability; communicate energy changes, skipped turns, actual damage/healing and status changes to #40. No hidden hand reveal. Pause safely for settings; invalidate queued actions on defeat, restart or abandonment.

### Boss-specific policies
#### Corrupted Bear — Hollowclaw minion
500 Sanity. Attrition through permanent Decay; no self-healing or armor. Prioritize early Decay applications, then conditional damage at 3/5 stacks and Corruption Eruption when stacks justify it. Use Maddening Roar against threatening attacks, Ravaging Charge against armor builds, Withering Maul against healing. Guardian's Last Stand only when its own Sanity threshold permits. Decay does not naturally decrease; tick once per round, never duplicate. Preserve healing reduction duration, pending draws and one-shot armor/damage modifiers. Test thresholds immediately below and at 3, 5 and 25% Sanity.

#### Corrupted Owl — Duskwatch minion
350 Sanity. Heavy damage with Exhaustion, not player Insight. Estimate effective damage after permanent and temporary Exhaustion, pending Exhaustion and armor. Prefer recovery energy or bypass when Exhaustion makes attacks weak; piercing is valuable against armor. Compare high base damage with future Exhaustion cost. Preserve pending application and recovery order, one-shot ignore flag, temporary reset and explicitly granted next-turn energy. Never apply newly pending Exhaustion to the attack that created it. Test 0/50/100+ Exhaustion, piercing and bypass, temporary recovery and next-turn energy.

#### Corrupted Deer — Withered Fawn minion
400 Sanity; no armor. Offensive corrupted healing damages player. Self-healing without self-Withering damages Deer; with self-Withering it restores Sanity. Player Withering prevents healing during next applicable combat phase; nonstacking. Energy cards cannot apply Withering. Prefer setup through Hollow Blessing or Desecrated Grove when healing is needed, then legal restoration while self-Withering active. Use player Withering against healing builds; avoid redundant application or self-harm unless an intentional tactical benefit is demonstrated. Test self-heal with/without Withering, full Sanity, offensive healing and expiration on correct owner phase.

#### Corrupted Spiky Beast — Thornback minion
500 Sanity. Persistent Spikes absorb damage up to a per-opposing-phase allowance; reset allowance, not stacks. Convert spikes to corrupted spikes and transfer on incoming attacks. Transferred Corruption persists; current multiplier 1 + stacks/500, integrate with #39 additive percentage rules. Player healing purifies ordinary spikes, allowance and untransferred corrupted spikes, even at full Sanity; transferred Corruption remains. Prefer building defense early, conversion when sufficient spikes and expected incoming attacks justify it, damage when lethal. Avoid treating spikes as ordinary armor or resetting all stacks each round. Test repeated hits exhausting allowance, next-phase reset, conversion, transfer and purification.

#### Corrupted Bird — Blighted Songbird minion
250 Sanity. Flight prevents direct incoming attacks, not periodic damage; expires after applicable opposing phase. While flying cannot attack. Greed prevents healing and Flight, nonstacking; healing above 50% triggers Greed, exactly 50% does not. Energy cannot activate Flight or remove Greed. Prefer legal damage when healthy or Greed active; at low Sanity choose healing/Flight when survival benefit exceeds damage. Do not assume Flight prevents lethal periodic damage. Test just below/exactly/above 50%, Greed restrictions, Flight expiration and periodic lethal.

#### Corrupted Rabbit — Shadowfoot minion
600 Sanity. Low direct damage; Leeching Poison is primary pressure and sustain. Prioritize poison applications and poison-dependent effects, especially against low armor, while taking guaranteed lethal when available. Healing uses actual Sanity damage after armor and overkill; obey healing restrictions. Do not use playable Rabbit poison logic or stack independent amplification multipliers. Current resolver halves stacks each round (floor); prior design specified halving when not refreshed. Resolve this discrepancy with #39 before changing behavior. Test armor fully absorbing poison, overkill, refresh/nonrefresh and healing cap.

#### Corrupted Wolf — Duskfang minion
750 Sanity. Native combat plus inherited ability from six other bosses; no recursive Wolf replication. Use catalog card-specific rarity weights and energy shifts, select eligible source/ability through existing resolver. Instability 0 allows native and inherited; 1 native only; 2 neither. Epic/legendary penalties follow existing resolver and expire after applicable next turn, not immediately. Evaluate native damage and expected inherited utility without guaranteeing random results. Respect inherited Exhaustion, Withering, Flight/Greed, Spikes/Corruption and Leeching Poison hooks. Flight takes priority over spike interactions. Never select Wolf as inherited source; inherited ability does not consume another hand card or cost. Test all six sources, rarity boundaries, shifts, unavailable inherited abilities, Instability 0/1/2, inherited expiration and no recursion.

### Minion contract (all seven)
All minions have exactly 150 maximum and starting Sanity, independent of player adventure buffs. Use the corresponding boss's complete deck, AI, effects and card artwork; retain unique minion portrait/name. No mixed playable-class decks or separate minion cards. Incomplete Corruption is an inherent, nonremovable, nonstacking modifier chosen once per encounter at 25%, 50% or 75% (equal probabilities). Scale direct damage, periodic damage and healing once before ordinary modifiers and armor. Do not scale energy, cost, stack application, duration, thresholds, armor, spikes or Flight. Replace existing post-resolution damage multiplier, not layer on top. Example: 20 base damage at 50% becomes 10, then 8 armor leaves 2 Sanity loss. AI uses effective values for decisions. Never reroll during encounter. Coordinate rounding and source attribution for periodic/leech healing with #39; do not double-scale healing derived from already scaled damage without agreed rule.

### Source card reference
The following tables reproduce catalog effect text, costs, copies and rarity from the supplied baseline, not new balance proposals. Ability handlers remain authoritative for implementation; reconcile any description/handler discrepancy with team. Each catalog is paired with its `*Abilities.js` file in the same directory.

#### `dev/classes/boss/corruptedBear/corruptedBear.js`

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

#### `dev/classes/boss/corruptedBird/corruptedBird.js`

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

#### `dev/classes/boss/corruptedDeer/corruptedDeer.js`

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

#### `dev/classes/boss/corruptedOwl/corruptedOwl.js`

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

#### `dev/classes/boss/corruptedRabbit/corruptedRabbit.js`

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

#### `dev/classes/boss/corruptedSpikyBeast/corruptedSpikyBeast.js`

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

#### `dev/classes/boss/corruptedWolf/corruptedWolf.js`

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


---

## #42 — Complete Adventure Pathing, Territory Progression, and Risk Events

[Full issue specification](sprint5/04_AdventurePathing.md)


**Sprint:** 5 | **Owner:** Julian (JuJulaw) | **Story points:** 13 | **Estimate:** 27 hours

### Objective
Deliver a complete playable branching adventure for each of the seven territories. A territory is one independent run, not a checkpoint in a single seven-boss run. Players choose a class and unlocked territory, navigate encounters, optionally accept risky deals, and defeat the territory boss. Permanent profile progression survives the end of a run; temporary effects never do.

Coordinate with #39 (combat lifecycle), #40 (status displays), #41 (enemy AI), Sammy's adventure results issue and Mike's achievements/settings issues. Do not implement separate competing reward or combat engines.

### Existing implementation and migration
Baseline: Sprint 4 commit `9fce30c`, inspected in the supplied source archive. `dev/pathing.js` contains `PATH_BOSS_ROUTES`, `PATH_NODES`, `pathCreateRun`, `pathNormalizeRun`, `pathPersistRun`, `pathOpen`, `pathLaunchCombat`, `pathStartNewRun`, `pathSelectBossRoute`, `pathAvailableNodes`, `pathDrawEffects`, `pathDrawEncounter`, `pathResolveCurrentEncounter`, `pathCancelEncounter`, and `pathMousePressed`. Preserve the working map, visual theme, route identities and navigation where compatible.

The current map starts at `start`, branches to `forest-guard` or `moonwell`, then to `old-shrine`, `rootbound-scouts`, `withered-grove` or `corrupted-pack`, and converges at `forest-boss`. A route can encounter at most two event nodes. Existing events use two fixed flat Sanity outcomes with a 50/50 roll. Existing combat launch constructs a list of named minions with 100 maximum Sanity and a 0.65 multiplier. Existing `pathOpen` persists a retry node on loss/abandonment. These are superseded by the rules below. `dev/combat/sketch.js` already consumes path Sanity modifiers during initialization; extend the integration to all four attributes. `dev/profiles.js` owns profile persistence. The existing URL handoff to `combat/combat_testing.html` may remain, provided encounter identity and state are validated and no stale result can advance a new run.

### Territory selection and permanent progression
All four playable classes are available from the beginning. Selecting a class grants access to its associated starting territory. Other unlocked territories are available to any class, regardless of the class that originally unlocked them.

| Stage | Territory ID | Starting association | Boss | Minion |
|---|---|---|---|---|
| 1 | corruptedBear | Bear | The Ruined Guardian | Hollowclaw |
| 1 | corruptedOwl | Owl | The Fallen Watcher | Duskwatch |
| 1 | corruptedRabbit | Rabbit (internal bunny) | The Hollowclaw | Shadowfoot |
| 1 | corruptedDeer | Wolf | The Hollow Saint | Withered Fawn |
| 2 | corruptedSpikyBeast | All four starting bosses defeated | The Blighted Carapace | Thornback |
| 2 | corruptedBird | All four starting bosses defeated | The Blighted Songbird | Blighted Songbird |
| 3 | corruptedWolf | All six preceding bosses defeated | The Duskfang | Duskfang |

First victory against any starting boss unlocks all four starting territories. Defeating all four distinct starting bosses unlocks both advanced territories. Defeating all six distinct preceding bosses unlocks Wolf. Defeating Wolf completes the story. Repeated victories against one boss do not substitute for distinct boss victories. Previously unlocked territories remain replayable. A single playable class may complete all seven territories. No automatic transition to the next territory and no separate progression mode.

Display locked territories with explicit prerequisites. Enforce the same prerequisites in the selection handler, not merely through disabled artwork. Persist unlocks and distinct boss victories to the selected profile via the achievement/progression integration. Never unlock another profile's territories. Coordinate the exact persisted schema with Mike; migrate older profiles without destroying existing decks or achievements.

#### Adventure achievement integration
| Achievement | Trigger |
|---|---|
| Breaking the Guardian | Bear boss victory |
| Eyes in the Darkness | Owl boss victory |
| Beyond the Shadows | Rabbit boss victory |
| Fallen Divinity | Deer boss victory |
| Woodland Protector | All four distinct starting bosses defeated |
| Breaking the Carapace | Spiky Beast boss victory |
| Silencing the Song | Bird boss victory |
| Into the Darkness | All six distinct preceding bosses defeated |
| The Forest Reclaimed | Wolf boss victory |

Emit a single validated boss-victory event with profile, class, territory, boss and run identity. Mike's achievement system owns permanent awards. One completed run equals one territory boss victory, including repeat victories; the 20-run achievement balance target means 20 territory completions, not 20 full seven-territory campaigns.

### Run initialization and branching
- Begin a fresh run only after a valid class, equipped legal deck, profile and unlocked territory are selected. Snapshot the deck for the run. Base player Sanity is 100; no inherited armor, energy, combat statuses or adventure modifiers.
- Preserve the branching map structure where possible. Only children of the current resolved node are selectable; completed or bypassed branches cannot be revisited for extra rewards. Inspecting an available node does not complete it.
- Use territory-specific background, boss identity, minion identity and encounter descriptions. Replace misleading plural enemy descriptions if only one enemy is fought at a time. Retain existing backgrounds rather than requiring new art.
- At most two event opportunities on any traversed route. A declined event becomes a minion encounter rather than a free passage. Advance only after a successful encounter or a resolved nonfatal accepted event.
- A minion victory returns to the map with the next legal choices. Boss victory completes the territory and hands off to the results screen. Player defeat or fatal event terminates the entire run; no checkpoint retry.
- No active adventure save/resume feature. If the current separate-page architecture needs temporary storage for navigation, distinguish it from permanent profile progression and reject stale or invalid sessions. Do not resume a run from the main menu after abandonment or a fresh application session.

### Minion encounters
Every territory uses its corresponding minion and boss deck from #41. Each minion has fixed 150 maximum and starting Sanity, independent of player adventure modifiers. Its deck has 40 cards (20 combat and 20 energy), hand size seven, and at most one combat card played per turn. No separate custom minion cards or player-card mixtures.

At encounter initialization select Incomplete Corruption once: 25%, 50%, or 75% effectiveness, equally likely. Preserve the selected value throughout that encounter. Scale direct damage, periodic damage and healing once before ordinary additive damage modifiers; do not scale energy generation/costs, status stack applications, durations, thresholds, armor, spikes or flight. The combat engine owns numerical application; pathing passes identity and the chosen multiplier and never reapplies it. Show the multiplier through #40. New encounters roll independently; rendering or opening a panel must not reroll an existing encounter.

### Event generation and player choice
Each event opportunity has a generated category: ordinary (50%) or dangerous (50%). Generate the event offer before acceptance, retain its identity and displayed terms while the player inspects it, and never regenerate it merely because the player closes the preview. The actual outcome is committed once upon acceptance.

| Event category | Buff | Curse | Instant defeat |
|---|---:|---:|---:|
| Ordinary | 60% | 40% | 0% |
| Dangerous | 60% | 35% | 5% |

The four possible affected attributes are maximum Sanity, outgoing damage, healing effectiveness and armor generation. Each offer must identify the attribute(s) affected by its possible outcomes, exact magnitude, category and probabilities. The selection distribution for attributes and whether buff and curse target the same attribute were not specified; coordinate with the team before locking those details. Do not invent additional effect categories.

| Attribute | Ordinary buff | Dangerous buff | Curse (either category) |
|---|---:|---:|---:|
| Maximum Sanity | +100% | +200% | -25% |
| Outgoing damage | +100% | +200% | -25% |
| Healing effectiveness | +100% | +200% | -25% |
| Armor generation | +100% | +200% | -25% |

Event screen: show thematic description, ordinary/dangerous label, exact potential effects and chances, including a prominent instant-defeat warning for dangerous offers. Provide `Accept Deal` and `Return to Path`. Inspecting is safe. Returning without accepting applies no modifier and requires the corresponding minion alternative before advancing through that opportunity. Preserve the original offer if it is inspected again before committing to the alternative; do not permit reroll farming. Once accepted or the alternative is committed, lock that choice. A double click, repeated result or stale callback cannot award a second effect. A fatal outcome invokes the same run termination flow as combat defeat, preserves permanent rewards already earned, and does not count as a completed run.

For deterministic tests, use injectable random values. Example interval convention (implementation choice): category roll [0,0.5) ordinary, [0.5,1) dangerous; ordinary outcome [0,0.6) buff, [0.6,1) curse; dangerous [0,0.6) buff, [0.6,0.95) curse, [0.95,1) defeat. No rounding of random values before comparing boundaries.

### Adventure modifier arithmetic and lifecycle
All event modifiers stack additively by attribute and persist for the remaining territory run. Effective attribute multiplier = 1 + sum of signed percentage modifiers / 100. Never multiply individual event modifiers together. No incoming damage modifier is introduced.

| Example | Effective multiplier | Example result |
|---|---:|---:|
| Ordinary buff | 2.00 | 100 base Sanity becomes 200 |
| Dangerous buff | 3.00 | 100 base Sanity becomes 300 |
| One curse | 0.75 | 100 base Sanity becomes 75 |
| Two ordinary buffs | 3.00 | 100 base Sanity becomes 300 |
| Two dangerous buffs | 5.00 | 100 base Sanity becomes 500 |
| Two curses | 0.50 | 100 base Sanity becomes 50 |
| Ordinary buff and curse | 1.75 | 100 base Sanity becomes 175 |
| Dangerous buff and curse | 2.75 | 100 base Sanity becomes 275 |

Different attributes are independent. An outgoing damage buff does not improve healing or armor. A healing curse does not lower maximum Sanity. Armor generation modifies new armor, not existing armor. Maximum Sanity modifiers affect the player's maximum and starting Sanity for each subsequent encounter; restore current Sanity to that effective maximum on encounter initialization. Do not scale enemy Sanity. Ordinary combat buffs/debuffs and armor clear between encounters; adventure modifiers remain. Integrate with #39's additive damage modifier pipeline, not an extra multiplicative damage stage. Example: 100 base damage with +100% adventure damage and +50% ordinary damage modifier gives 250 before other applicable adjustments. Use the shared combat rounding/order convention; fractional results and flat bonus ordering must be agreed with Rene rather than independently implemented.

Maintain a run-level list of applied effects with attribute, signed percentage, source event and unique resolution identity. Derive totals from that list, not repeated mutations to base stats. Expose individual effects and totals to map and combat UI. Clear effects on victory, defeat, abandonment, restart and fresh territory entry. Never persist them as permanent achievement rewards.

### Combat handoff and lifecycle contracts
- Pass selected profile, class, deck snapshot/reference, territory, run ID, encounter ID, enemy identity, minion effectiveness if applicable, and current adventure effects to combat initialization. Validate the handoff against the active run; do not trust arbitrary URL values as proof of victory or ownership.
- Combat returns exactly one terminal result for the matching encounter. Minion victory resolves that node; boss victory triggers permanent progression and completion. Loss or abandonment terminates the run, not a retry node.
- Settings restart cancels pending actions and creates a fresh run of the same class/territory/deck; End Adventure returns to main menu. Sammy owns terminal screens and Mike owns settings controls; use shared lifecycle functions.
- Ensure navigation, refresh, back button, stale callbacks and repeated clicks cannot replay an already processed reward. Preserve permanent achievements earned during combat even if the player later loses.
- Use existing path/combat music and territory backgrounds. Boss soundtrack selection is handled separately. No new music or art required in this issue.


---

## #43 — Implement Adventure Completion, Defeat, Abandonment, and Result Screens

[Full issue specification](sprint5/05_AdventureCompletion.md)


**Sprint:** 5 | **Owner:** Sammy (Sammy527) | **Story points:** 7 | **Estimate:** 13 hours

### Objective
Complete the lifecycle of an adventure in Whimsy & Woe. Every territory is an independent run. A player who defeats its boss completes that run; a player who reaches zero Sanity loses the entire run and must start a fresh adventure from the main menu. Permanent profile progression survives every outcome. Temporary combat and adventure state does not survive termination.

Coordinate with Rene (#39 combat lifecycle, #40 interface), Julian (#41 enemy AI, #42 pathing), and Mike (achievement persistence and Settings). Do not create independent combat, reward, or path engines. This issue owns outcome handling, result presentation, abandonment confirmation, cleanup and navigation.

### Existing source and required changes
Baseline inspected: Sprint 4 commit `9fce30c`.

- `dev/combat/sketch.js`: `endTurn()` currently checks Sanity after round processing, advances sequential path enemies, and sets `gameOverMessage`. Its defeat message explicitly says returning to checkpoint. `returnToPathAfterCombat()` constructs a URL with `pathResult`, `pathNode`, and profile ID. `drawPathReturnButton()` and `mousePressed()` allow return to path after either outcome; the general restart button calls `startBattle()`. Replace checkpoint and in-place restart behavior for adventure encounters. Preserve isolated test/tutorial behavior where appropriate.
- `dev/pathing.js`: `pathCreateRun()` initializes `bossId`, `currentNodeId`, `completedNodeIds`, `pendingNodeId`, `retryNodeId`, `effects`. `pathNormalizeRun()` restores saved run data. `pathPersistRun()` writes `selectedProfile.paths.branchingPath`. `pathOpen()` processes URL results, currently sets `retryNodeId` for losses and abandonment, and can restore pending encounters. Replace these retry/resume semantics. `pathResolveCurrentEncounter()` currently completes a node and sets `pathVictory` for a boss. `pathDrawVictory()` currently offers NEW PATH and MAIN MENU. Update to the territory completion flow below.
- `dev/profiles.js`: `createProfile()` initializes `achievements`, `classes`, `paths`, `savedDecks`, selected class and profile identity. `saveProfiles()` owns persistence. Preserve existing permanent data and coordinate any schema migration with Mike.
- `dev/mainMenu.js`, `dev/sketch.js`, `dev/combat/combat_testing.html`: integrate screen navigation and the existing cross-page combat handoff. Do not assume that a URL result alone proves a valid encounter outcome.

### Outcome contract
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

### Combat result detection
Use the authoritative outcome emitted by #39. Check lethal effects immediately after resolution, including direct attacks, periodic effects, replicated attacks, healing converted to damage and multi-hit abilities. Do not wait for an extra End Turn click. Enemy periodic damage resolves before player periodic damage; if the enemy dies, do not execute the player tick. Never resolve both victory and defeat for one encounter. Do not implement a second independent damage calculation in the result screen.

Once terminal, stop new cards, drag/drop, discard confirmation, AI decisions, delayed damage, animations that trigger effects, and turn transitions. Cosmetic animation may finish only if it cannot mutate gameplay. Capture a stable result before clearing transient state. A click or animation callback must not finalize the same encounter twice.

If a node contains sequential minions, a single enemy death does not complete the entire node until its required encounters are won. Coordinate exact node composition with #42. Each new encounter starts with player Sanity restored to the adventure-adjusted maximum, zero armor/energy, a fresh shuffled equipped deck and seven-card hand, with applicable adventure modifiers retained. Do not carry ordinary combat effects into the next encounter. Do not spawn a second enemy simultaneously.

### Encounter victory presentation
Show the defeated enemy's name and an unambiguous victory message. Display newly earned permanent rewards, if any, using the actual achievement system result rather than estimating them. For a completed minion node, provide a Return to Path action. If additional minions remain, use the agreed sequential encounter transition instead of prematurely completing the node. Mark the correct node complete exactly once; preserve previous path choices, event outcomes and adventure modifiers. The next legal node choices must match #42. No completed encounter can be replayed within that same run.

### Territory victory and final story completion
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

### Defeat and fatal events
Zero Sanity is a terminal run failure, regardless of encounter location or remaining enemies. Remove checkpoint language, retry-node state and adventure restart-in-place buttons. Show a defeat screen identifying the failed encounter or fatal event, with a clear explanation that the adventure has ended and permanent rewards earned so far are retained. The only required continuation is Main Menu. The player may choose another adventure afterward, but cannot resume the failed path, reroll its event, retry the same fight in place or preserve its temporary modifiers.

Fatal dangerous events (5% conditional chance in #42) use the same run-failure lifecycle without requiring combat. Do not award a boss victory or completed run. Declining a deal is not a fatal event, a loss, or abandonment; it leads to the minion alternative specified by Julian.

### Abandonment and restart integration
Provide a shared termination interface for Mike's Settings controls, accessible from both adventure map and combat. Suggested API names are illustrative, not mandatory: `finishAdventure(result)`, `requestAbandon()`, `confirmAbandon()`, `restartAdventure()`.

Before abandonment or restart, show a modal confirmation explaining loss of temporary path progress and retention of permanent rewards. Cancel closes the modal and restores the exact previous state, including selected cards, hand, energy, current turn and path node. While modal is open, underlying gameplay input is blocked and asynchronous gameplay must not advance. Coordinate pause/resume behavior with Rene and Mike.

Confirmed End Adventure terminates the run and returns to main menu. Confirmed Restart Path terminates the old run as abandoned and creates a fresh run using the same profile, class, territory and equipped deck. It is not a victory or completion. Reset path position, completed nodes, event outcomes, encounter state, and temporary modifiers. Generate new event and minion corruption choices; randomness may coincidentally produce the same outcomes. Do not reset achievements or settings. No confirmation is needed to acknowledge a terminal victory or defeat.

### State retention and cleanup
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

### Reliable result handoff and persistence
Associate each run and encounter with a unique identity and active profile, class and territory. Validate a result against the pending encounter before accepting it. Reject stale, duplicated, mismatched or malformed results, including a result from a prior run or another profile. URL parameters alone must not award progression. Remove consumed result parameters from navigation history using the existing approach where appropriate. Browser Back, refresh and repeated clicks must not duplicate completion or revive a terminal run.

Commit permanent progression before discarding the active run state or navigating away. Coordinate idempotent award and completion handling with Mike; avoid double-counting if combat and path pages both observe a result. If saving fails, do not falsely announce a durable unlock or silently lose earned progress. Preserve enough result information to report the failure and allow safe persistence retry without replaying combat or re-awarding. Exact transaction/storage schema is a coordination decision, not a requirement to build a backend. This is a local browser game.

Standalone test battles and tutorials must not award adventure progression or alter an active run. Keep profile isolation: no result for profile A may mutate profile B, even if the selected profile changes between screens.

### Visual and navigation requirements
Use the existing 1000 x 650 canvas and forest theme. Distinguish encounter victory, territory victory, final story victory, defeat and confirmation visually and textually. Keep controls readable, visible and non-overlapping, including long enemy names and multiple rewards. Do not require a new art asset for every result screen. Exact layout, wording and animation are delegated to Sammy. Integrate music transitions with Mike: result presentation must not start duplicate tracks, and returning to main menu restores main-menu music. Honor brightness and audio settings. Do not use color alone to communicate outcome.


---

## #44 — Implement Achievements, Card Unlocks, and Permanent Profile Progression

[Full issue specification](sprint5/06_Achievements.md)


**Sprint:** 5 | **Owner:** Mike (MikeKJMU) | **Story points:** 13 | **Estimated hours:** 15

### Objective and scope
Implement a functional achievement catalog, progress tracking, immediate permanent rewards, achievement screen, and deck builder integration. All four classes are available from the beginning. Each has 15 combat designs (9 starting, 6 locked) and five class-earned universal Energy rewards. Six universal Energy designs start unlocked. Total: 60 combat + 26 Energy = 86 designs, 42 initially available and 44 unlockable. There are 53 achievements: 24 combat rewards, 20 Energy rewards, nine adventure achievements. The balance target is all rewards attainable within approximately 20 completed territory adventures across classes, subject to playtesting; do not automatically award rewards at that threshold.

### Existing source and compatibility
Baseline commit 9fce30c. `dev/profiles.js` initializes `achievements: []`, `classes`, `paths`, and `savedDecks`. `dev/classes/bear/bear.js`, `dev/classes/owl/owlClass.js`, `dev/classes/bunny/bunnyClass.js`, `dev/classes/wolf/wolfClass.js` already associate locked abilities with achievement IDs. `dev/deckBuilder/energyCards.js` provides `isEnergyCardUnlocked` and achievement-linked Energy definitions. `dev/deckBuilder/deckBuilder.js` provides `isDeckCardUnlocked` and validation; `dev/deckBuilder/deckBuilderScreen.js` renders locked cards. Reuse existing IDs and ownership checks. Rabbit is the display name; bunny remains the existing internal identifier. Update old requirement descriptions to the approved requirements below, including legacy Bear IDs whose names no longer describe the threshold. Do not silently revoke previously earned rewards.

### Complete reward catalog
Every row is one achievement; the reward name is the existing card name. Requirements apply only while playing the indicated class. E = universal Energy reward; C = class-specific combat reward. Existing IDs below are verified against the source catalog.

#### Bear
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

#### Owl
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

#### Rabbit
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

#### Wolf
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

### Adventure achievements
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

### Progress tracking contract
Use resolved gameplay events, not draw-loop polling or animation frames. Suggested events: cardPlayed (effective and printed cost, class, unique action ID), damageResolved (source, target, actual Sanity lost, effect type), healingResolved (actual Sanity restored, source), armorGenerated (actual gain and new total), energyGenerated (actual gain), statusApplied (positive stack delta and new total), insightConsumed (amount actually removed), packmateResolved (parent action ID), encounterWon (enemy ID, boss/minion, final Sanity/max, Armor), territoryWon (run ID, boss ID, class). Emit only from successful actions in a real adventure; exclude test battles, rejected plays and previews. Count periodic damage and immediate damage according to their true source. Count actual Sanity loss after armor and clamp to remaining Sanity; healing excludes overheal. Poison refresh without positive added stacks does not increase cumulative Poison. Track positive Insight gain rather than repeated snapshots. Count resolved Packmate copies, not attempts or native actions; no recursive credit. Cards played count successful Energy and combat cards, not replicated effects. Use final Sanity relative to current modified maximum; exactly 50% is not below 50%. Full Sanity means current equals maximum. Per-turn counters reset at round boundary; lifetime counters persist through loss and abandonment. Check thresholds on each relevant event, including a single event crossing multiple thresholds. Evaluate victory-only criteria before clearing encounter state. Record unique encounter/run IDs or equivalent guards to prevent duplicate victories. For Owl Heavy Energy, confirm whether printed or effective cost is intended before implementing; for multi-hit attacks confirm whether single attack means one damage instance or one card resolution. Do not silently choose incompatible semantics.

### Persistence and integration
Keep `profile.achievements` as the canonical array of completed IDs consumed by existing unlock functions. Proposed additional fields: `achievementProgress` for class-scoped lifetime counters and best values; `adventureProgress` for distinct defeated bosses, unlocked territories, completed runs by class, counterpart victories, storyCompleted. Normalize missing fields on old profiles without discarding existing data; retain unknown IDs safely. Save progress immediately on successful event or reward; handle save failures visibly without claiming a durable unlock. Profile A must never affect profile B. Reopening or refreshing must preserve completed rewards and counters. Do not persist active combat as a resumable run. Restart, defeat, abandonment and fatal events retain earned rewards and lifetime counters but clear temporary counters. Avoid writing stale profile snapshots over newer progress. Keep the existing achievement ID mapping even where legacy Bear ID text differs from approved requirement. Reconcile old displayed achievement descriptions with this catalog.

Coordinate with #39 combat lifecycle for event emission, #40 for feedback, #41 for boss/minion identity, #42 for territory gating, #43 for exactly-once results and reset. Proposed modules under `dev/achievements/`: achievementCatalog.js, achievementManager.js, achievementScreen.js, achievementNotifications.js. Names are suggestions; use the existing project conventions. Centralize requirement definitions so UI and award logic cannot disagree. Keep logic independently testable without p5 rendering.

### Achievement screen and notifications
Connect the main menu Achievements button to a functional screen with Back navigation. Use the existing 1000x650 layout and art style. Five categories: Adventure (9), Bear (11), Owl (11), Rabbit (11), Wolf (11). Display total completed /53 and category completed counts; show each achievement name, requirement, progress, locked/completed state, reward card artwork or territory reward. For lifetime goals show current/target; for peak or one-turn goals show best recorded value or clear completion state; for distinct bosses show checklist or count. Scroll or paginate without clipping. Reward notifications appear immediately, queue multiple rewards without overlapping, and do not block gameplay or duplicate after reload. Use readable text and existing assets; final artistic styling can be polished later.

### Deck builder behavior
Unlocked Energy cards are usable by every class; unlocked combat cards only by their own class. Locked cards remain visible but cannot be added or equipped. Revalidate saved decks on load/equip/start; enforce 40 cards, 10–30 combat and Energy each, at least four distinct combat cards and existing copy limits. Use the selected profile's achievements, not a global unlock list. An earned card becomes available on the next deck builder visit without restarting the browser; never automatically insert it into a deck or mutate an active combat hand. Preserve equipped and saved decks across adventures and profiles. If legacy decks contain invalid cards, report the problem and allow correction rather than silently substituting cards.


---

## #45 — Implement Settings, Audio Controls, Brightness, and In-Adventure Controls

[Full issue specification](sprint5/07_Settings.md)


**Sprint:** 5 (December 7–11, 2026)  
**Owner:** Mike (MikeKJMU)  
**Story points:** 8  
**Estimated effort:** 8 hours

### Objective

Deliver a functional Settings screen from the main menu and an in-adventure settings overlay accessible from the path and combat screens. Players can independently adjust music, sound effects and brightness without restarting the game. Active adventures additionally expose confirmed Restart Path and End Adventure actions. Settings must never alter permanent profile progression or accidentally advance combat.

### Existing implementation and integration

The Sprint 5 baseline archive contains `dev/audio/musicManager.js`, which already manages a single looping Audio object, track requests, browser interaction unlocking, fade-out/fade-in transitions and persisted music preferences. Its public API is `play(track)`, `update(screen)`, `setVolume(value)`, `setMuted(value)`, `getVolume()`, `isMuted()` and `getCurrentTrack()`. Volume is normalized to 0–1 and defaults to 0.35. The existing storage key is `ww_music_settings_v1`; retain compatibility. Existing screen mappings include startup, profileSelection, loading, mainMenu, classSelection, deckBuilder, pathMap, pathEncounter, pathVictory and combat. Do not restart music merely because Settings opens.

`dev/mainMenu.js` contains the Settings menu entry. `dev/sketch.js` loads `assets/sounds/button.click.wav` and `assets/sounds/damage.wav` and provides `playButtonSound()`, `playDamageSound()` and `playCardFlipSound()`; card flip loading is currently commented out. Route actual sound playback through the new sound preference mechanism. Do not require a new card flip asset for this issue. Audit the separate combat entry point and any direct sound calls so preferences apply there too.

Coordinate with #39 (combat lifecycle), #40 (combat interface), #42 (pathing), #43 (adventure results), #44 (profile progression) and the boss soundtrack issue. Proposed module names are `dev/settings.js` and `dev/audio/soundManager.js`; exact names and layout are implementation choices, not existing APIs.

### Settings values

| Control | Range | Default | Persistence |
| --- | --- | --- | --- |
| Music volume | 0–100% | 35% | Global browser |
| Music mute | On/off | Off | Global browser |
| Sound effects volume | 0–100% | 50% | Global browser |
| Sound effects mute | On/off | Off | Global browser |
| Brightness | 50–150% | 100% | Global browser |

All preferences are independent of selected profile and apply across screens and adventures. Use numeric labels beside sliders. Clamp valid finite values to range and fall back to defaults for malformed or missing values. Storage failures must not prevent play; retain preferences in memory for the session when persistence fails. Never clear unrelated localStorage keys. Restore Defaults restores only these five preferences, not achievements, decks, territories, profiles or active adventure state.

### Music controls

Use existing MusicManager setters/getters rather than constructing a second background audio player. Convert displayed percentages to normalized values. Slider changes take effect immediately, including during a track transition. Muting silences music without losing the stored slider position; changing the slider while muted changes the stored preference but not audible output. Unmuting uses the latest value. Zero volume is not required to change the mute toggle. Preserve looping, current track identity and playback position when opening or closing Settings.

The existing fade implementation captures its target when a fade begins and the setters skip immediate volume changes while transitioning. Address this explicitly: muting during a fade must silence immediately and no pending fade callback may restore audible volume while muted. Changes during fade-in must converge on the latest target without creating overlapping tracks or losing pending track requests. Test rapid slider changes, mute/unmute, and navigation during fades. Respect browser autoplay restrictions; do not bypass user interaction requirements.

### Sound effects

Provide a shared sound preference mechanism with normalized volume and mute, independent of MusicManager. Suggested storage key `ww_sound_settings_v1`. Apply preferences to loaded button and damage sounds and any other currently enabled effects, including combat. Apply changes to active effects where supported and always to future effects. A muted sound must not be played audibly. Missing/unloaded sound assets should be safely skipped. Do not introduce new required audio assets or change gameplay timing. Ensure that a button click used to mute sound does not produce a subsequent audible click while muted.

### Brightness

100% preserves the existing visual appearance. 50% darkens and 150% brightens the game view. Update immediately and persist. Apply consistently across startup, profiles, menus, class selection, deck builder, achievements, path, encounters, combat, result screens and all seven boss environments. Use a centralized rendering mechanism or equivalent shared implementation rather than individually altering artwork. Do not permanently modify asset pixels, change combat state, intercept input, or apply brightness twice when switching screens. Ensure controls, text, card costs and status icons remain legible at both extremes. Exact filtering implementation is left open; preserve readable settings controls even at extreme brightness.

### Main menu and overlay

Activate the existing Settings entry. Main menu settings expose audio, brightness, Restore Defaults and Back. Escape or Back returns to the originating screen without resetting it. Do not expose adventure termination actions when no adventure is active.

During pathing and combat provide an accessible settings entry and overlay with the same controls plus Restart Path and End Adventure. Maintain the existing 1000×650 canvas design and theme. Opening the overlay must not consume cards, trigger path nodes, change energy, discard a hand, reroll an event, or advance a turn. Block underlying pointer and keyboard interactions while modal controls are active. Preserve hover/selection state where practical. Closing restores the originating screen and current encounter without reconstructing it.

Coordinate with #39 on safe pause boundaries for enemy actions and animations. Pending callbacks must not resolve into a terminated run. Do not interrupt a partially committed atomic combat effect; settle it once or defer opening until a safe boundary. While the overlay is open, prevent new combat actions and pause/defer automatic progression at safe boundaries. Closing must not replay a completed effect or duplicate an enemy turn. Exact scheduling mechanism is an implementation choice shared with the combat owner.

### Restart Path

Available only during an active adventure. Selecting it opens a confirmation explaining that current path progress, temporary effects and combat state will be lost but permanent rewards remain. Cancel returns to the overlay with unchanged adventure state. Confirm invokes the shared lifecycle from #43, not an independent reset routine.

Restart abandons the old run without awarding completion and initializes a fresh adventure with the same selected profile, class, territory and equipped deck. Begin at 100/100 base Sanity, zero armor and energy, no temporary buffs/curses or combat effects. Initialize fresh path/event state, fresh encounter decks and new minion corruption rolls at the appropriate encounter initialization. Do not carry old event results or retry checkpoints. Preserve saved/equipped decks, settings, achievements, achievement counters, unlocked cards and territories. Validate deck and territory before launch; if initialization fails, show a safe error and return to the menu rather than leaving a half-active run. Prevent duplicate confirmation and stale callbacks.

### End Adventure

Available only during an active adventure. Show confirmation with the same loss/retention explanation. Cancel preserves the run. Confirm abandons the run, clears temporary state and returns to main menu. Do not award boss victory, completed run or story completion. Previously earned permanent rewards remain. Switch music using the existing manager and normal screen transition. Reuse the shared termination logic from #43; ensure any active encounter and pending actions are invalidated. No checkpoint resume after abandonment.

### Integration boundaries

Settings owns presentation, preferences, modal input and calls into the shared lifecycle. Combat owns phase progression and safe callback cancellation. Pathing owns new run generation. Adventure completion owns terminal outcome and cleanup. Achievements owns permanent reward tracking. Soundtrack work owns the new boss track mapping. Avoid duplicating these systems. Agree on shared interfaces before wiring buttons. Do not alter boss stats, card mechanics, achievement thresholds or path probabilities in this issue.


---

## #46 — Implement Seven Unique Boss Soundtracks and Music Transitions

[Full issue specification](sprint5/08_BossSoundtracks.md)


**Sprint 5 (December 7–11, 2026)** | **Owner:** MikeKJMU | **Story points:** 8 | **Estimated effort:** 8 hours

### Objective
Create seven original instrumental boss themes for Whimsy & Woe and integrate them into the existing music manager. Each boss should have a distinct musical identity that complements its environment and combat mechanics. Composition is trial-based: audition, revise and select the strongest result rather than prescribing exact tempo, instrumentation or length in advance.

### Existing implementation (Sprint 4 baseline)
- `dev/audio/musicManager.js` owns one looping HTML Audio instance, track registry, screen mapping, requested/current track, user-interaction unlock and fade timers. Its URL base resolves to `dev/assets/music/` relative to the script.
- Existing tracks: `mainMenu` → `main-menu.mp3` (The Enchanted Woodland), `deckBuilder` → `deck-builder.mp3` (A Moment of Respite), `adventure` → `adventure.mp3` (Beyond the Trees).
- Existing API: `play(track)`, `update(screen)`, `setVolume(value)`, `setMuted(value)`, `getVolume()`, `isMuted()`, `getCurrentTrack()`. Volume is normalized 0–1, default .35; preferences stored under `ww_music_settings_v1`.
- Existing fade-out is 500 ms and fade-in 700 ms. Preserve smooth transitions; exact timing may be tuned if necessary.
- `dev/sketch.js` calls `MusicManager.update(gameState)`; `dev/combat/sketch.js` currently calls `MusicManager.update("combat")` before resolving the boss selection. All combat currently uses adventure music.
- `dev/combat/boss_testing/bossCatalog.js` provides the seven exact boss IDs. The combat code also creates boss-derived path minions with `isPathMinion = true`; a boss-derived minion must not trigger its boss theme.
- Current manager rejects unknown track keys silently and resets unlock state on playback rejection; implement bounded fallback for unavailable assets, while retaining browser gesture handling for autoplay restrictions.

### Seven deliverables
The IDs below are existing catalog identifiers; filenames and creative directions are proposed conventions, not existing assets or mandatory musical arrangements.

| Boss ID | Proposed MP3 filename | Creative direction |
|---|---|---|
| corruptedBear | boss-bear.mp3 | Weight of Ruin: heavy, slow, oppressive guardian; attrition and decay |
| corruptedOwl | boss-owl.mp3 | Beneath the Watchful Eye: suspense, precision and sudden powerful accents |
| corruptedRabbit | boss-rabbit.mp3 | Venomous Pursuit: agile, uneasy, relentless rhythmic motion |
| corruptedDeer | boss-deer.mp3 | Hollow Benediction: mournful, corrupted sacred atmosphere |
| corruptedSpikyBeast | boss-spiky-beast.mp3 | Thorns of Torment: defensive tension, jagged rhythmic texture |
| corruptedBird | boss-bird.mp3 | Broken Melody: airy phrases, unsettling contrast between flight and grounded danger |
| corruptedWolf | boss-wolf.mp3 | Last Howl: climactic final confrontation; optional echoes of other themes |

### Composition and asset requirements
- Produce one distinct original MP3 per boss. Do not reuse the adventure track as the final boss deliverable or incorporate unlicensed recordings.
- Audition each track in its actual battle context. Revise harsh clipping, distracting repetition, abrupt loop boundaries or excessive loudness relative to existing music.
- Tracks must loop without a conspicuous silence or jarring ending. Choose duration, tempo and instrumentation through experimentation; no fixed minimum length is imposed.
- Keep music subordinate to gameplay and sound effects. Use reasonably consistent perceived loudness across the ten tracks; avoid clipping. Test at default 35% and at higher/lower settings.
- Place final MP3s in `dev/assets/music/`, with case-sensitive filenames matching the registry. Keep any generation/source information needed for reproducibility or licensing in documentation.
- No separate minion soundtrack, dynamic low-Sanity music, adaptive layers or orchestral variations are required this sprint.

### Playback routing
| Context | Expected music |
|---|---|
| Startup, profile selection, main menu, class selection | Existing mainMenu track |
| Deck builder | Existing deckBuilder track |
| Path map, event, ordinary minion combat | Existing adventure track |
| Actual territory boss combat | Theme for that boss ID |
| Settings overlay | Continue underlying track without restarting |
| Return to path or restart path | Adventure track |
| Return to main menu after completion, defeat or abandonment | Main menu track |

During a result screen, preserve the encounter theme until navigation changes context; coordinate with #43 if the result screen is implemented as a separate page. Do not introduce an extra victory or defeat soundtrack. This is a proposed transition convention, not a new gameplay requirement.

### Integration requirements
1. Extend the existing registry with seven tracks and one explicit boss-ID-to-track mapping. Keep the three existing tracks and public settings API compatible.
2. Select music after encounter identity is validated, not merely because the screen is `combat` or a minion inherits boss mechanics. Use actual encounter type and boss ID. Unknown IDs or unavailable boss assets should use adventure music where a valid combat encounter exists; do not suppress existing gameplay validation errors.
3. Ensure repeated draw/update calls for the same context do not restart audio or reset playback position. A boss-specific request must not be overwritten by generic combat updates every frame.
4. Keep one active music stream. Preserve fade-out/fade-in and ensure the latest valid context wins when navigation changes during an outstanding transition. Ignore stale callbacks and clear superseded timers.
5. Coordinate with #45: volume and mute changes apply immediately, including during fades. Opening and closing settings must not change track or playback position. Persist preferences across navigation and reload; never restore audible volume while muted.
6. Preserve click/keyboard unlock behavior. A blocked playback request must not break gameplay; allow retry after a valid user gesture. Distinguish browser permission rejection from missing or unsupported media. Handle media error events as well as rejected play promises. Fall back once to adventure for a failed boss asset; if fallback also fails, remain silent and log a useful warning rather than retrying endlessly.
7. Coordinate with #42 and #43 for path, result, restart and abandonment routing. Do not alter encounter logic, profile progress or card mechanics to implement audio.
8. Verify relative asset URLs in local development and GitHub Pages deployment, including the repository subpath. Do not hardcode localhost or an absolute root URL.


---

## #47 — Create and Integrate Boss Combat and Energy Card Artwork

[Full issue specification](sprint5/09_BossCardArtwork.md)


**Sprint 5 | Mike (MikeKJMU) | 13 story points | 13 estimated hours**

### Objective
Produce finished PNG cards using the existing playable-card visual template, changing illustrations to match each corrupted ability. Preserve typography, layout, rarity borders, cost, name and effect text. No new abilities or balance changes. Minions reuse corresponding boss artwork. Coordinate with #39, #40 and #41.

### Production inventory
Baseline 9fce30c. The following inventory is extracted from the seven boss definition files. Existing paths are preserved; null image fields require new paths. Proposed new filenames follow the Bear convention. Verify actual assets locally before generating replacements; the supplied archive excludes PNGs.


#### corruptedBear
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

#### corruptedBird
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

#### corruptedDeer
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

#### corruptedOwl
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

#### corruptedRabbit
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

#### corruptedSpikyBeast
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

#### corruptedWolf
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

### Scope and workflow
The extracted inventory contains **116 distinct cards**, not 140. Physical deck copies do not require separate images. Do not invent additional cards to reach an earlier estimate.

1. Audit existing PNGs, dimensions and templates in the local repository; reuse completed accurate artwork.
2. Produce unique illustrations matching each card effect and corrupted creature. Use consistent framing, legible text and existing rarity conventions.
3. Export PNGs with exact case-sensitive filenames. Fill null image references in the corresponding catalog; use `assets/cards/boss/corrupted_<boss>/<combat or energy>/` as a proposed convention consistent with Bear.
4. Compare every name, cost, rarity and effect with catalog and resolver; report discrepancies to combat owner rather than silently changing mechanics.
5. Verify asset loading from actual combat entry point, enemy reveal, hover and minion reuse, including GitHub Pages relative paths. Avoid duplicate loads or rendering failures; preserve existing player artwork.

