# Complete Combat Interface, Dynamic Status Displays, and Effect Tooltips

**Sprint:** 5 (December 7–11, 2026)  
**Owner:** @Renco-1034  
**Story points:** 7  
**Estimated effort:** 15 hours  
**Dependency:** #39 (Combat System)  
**Baseline:** `9fce30c`

## Objective
Make the actual combat state understandable throughout every encounter with all four playable classes, seven bosses and seven minions. Preserve the existing magical theme, card art, cursor, animations and 1000 × 650 canvas. This issue owns presentation and input feedback, not new card mechanics or AI strategy. Use the authoritative combat engine state rather than maintaining a second set of gameplay values.

## Existing source and integration
- `dev/combat/sketch.js`: `drawInfoPanel` currently displays a card name under a Class heading; `drawEnergyMeter` displays player energy; `drawArmor` handles armor; `drawTurnText` handles turn text. `getBuffRows` lists player Insight, Packmate, Charged and Fury. `getNerfRows` lists enemy Bleed, Poison, Weakened and Blunted. `drawStatusPanels` places expanding boxes side by side and the battle log below. `drawStatusBox` uses content-dependent width and 30-pixel rows. `drawBattleLog` places newest entries at the bottom. Extend or replace these presentation functions without duplicating the engine.
- `dev/combat/playersanity.js`: existing bar animates `displaySanity` but already prints actual `sanity / maxSanity`. Preserve that distinction and extend equivalent behavior to enemies.
- `dev/combat/card.js`, `abilityEffects.js`, `effects.js`, `pile.js`, `button.js`, `cursor.js`: preserve card interaction, effects and controls. Keep `dev/combat/boss_testing/sketch.js` compatible with shared presentation where applicable.
- Use the class and boss catalogs and `dev/deckBuilder/energyCards.js` for card metadata. Coordinate status snapshots, phase transitions and actual resolution events with #39.

## 1. Combatant statistics
Both combatants must have clearly associated name, current/max Sanity, current Energy and Armor. Show actual numerical values immediately after resolution; animated bars may interpolate independently. Show zero armor and energy explicitly or with an unambiguous zero indicator. Max Sanity must reflect adventure modifiers, not a hardcoded 100. Minions always display 150 maximum; bosses use their catalog values. Do not clamp a displayed energy value to a visual meter limit if the engine allows more. Distinguish actual damage, absorbed armor, and actual healing in feedback; never show overheal as restored Sanity. Preserve red/green flashes and existing animations without delaying authoritative values.

## 2. Phase and card interaction
Show initialization/shuffle, player action, discard selection, enemy action, enemy discard, round resolution and terminal result as distinct phases. End Turn opens discard selection; selected cards have an unmistakable highlight, with Confirm, Skip and Cancel controls. Skip retains all; Cancel returns to action phase unchanged. Display retained hand and replenishment accurately. Disable illegal actions while resolving, during enemy turns, during settings overlay and after terminal results. Show effective energy cost including Rabbit discounts; zero-cost cards must be identifiable. Unaffordable cards remain inspectable with clear feedback. Enemy plays reveal the actual energy cards followed by at most one combat card; multi-hit and replication are effects of that card, not additional card plays. Never reveal enemy unplayed cards, discard identities or draw order. Public hand/pile counts may be displayed if space permits.

## 3. Status presentation contract
Provide compact, distinguishable status indicators for both combatants, grouped by owner and effect category. Each active effect has a name/icon, value or stack count, and hover description. Include duration in rounds, phases, remaining attacks, or persistent scope as appropriate; do not label every duration as turns. Separate permanent encounter stacks from temporary modifiers and adventure-wide effects. Show pending effects distinctly from active effects. Remove expired/consumed effects immediately, update values without duplicate icons, and allow multiple simultaneous effects. Do not rely on color alone. A shared read-only status descriptor may contain owner, effect ID, label, value, duration, source and description; exact implementation is flexible. Rendering and hovering must never consume effects, advance RNG, trigger achievements or mutate combat state.

## 4. Playable class status inventory
| Class | Required indicators and descriptions |
|---|---|
| Bear | Armor, Bleed on target (current stacks and next tick; decreases by one after tick), Charged flat next-attack bonus, Fury remaining attacks (+50% each), Roar percentage reduction, Bear Hug flat reduction, Unbreakable one-round reduction, Counter Claw armed counter and damage, Winter Slumber action-phase termination feedback. |
| Owl | Insight percentage, persistence and eligibility: 2-cost attacks do not benefit or consume; 3-cost damaging attacks eligible at <=100%; 4+ eligible at any value. Perfect Foresight preservation flag; Descending Strike next enemy attack reduction. Do not promise that every next attack consumes Insight. |
| Rabbit (bunny) | Combo count, effective cost discount, eligible overcharge and energy consumed, Poison stacks and refresh state. Explain that unrefreshed player poison clears before its round-end tick under current resolver. Distinguish player Poison from boss Leeching Poison. |
| Wolf | Packmate chance, guaranteed copies and remainder probability, packmate damage bonus, round reset. At 250%, show two guaranteed copies plus 50% chance of another. Show resolved copies in feedback without representing them as extra cards. |

## 5. Boss and minion status inventory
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

## 6. Universal energy and adventure modifiers
Show energy generation and secondary effects for all 26 universal energy definitions, including six starting cards (Basic +1, Double +2, Vital +1 and 2 heal, Recovery +1 and 5 heal, Fierce +1 and 5 next damage, Protective +2 and -8 next enemy attack). Use catalog metadata for the twenty unlockable cards and all boss energy cards; audit every effect that creates a persistent or temporary status. Instant effects need feedback, not permanent icons. Wolf energy replication must display actual resolved effects.

Show adventure modifiers separately from encounter statuses: maximum Sanity, outgoing damage, healing effectiveness and armor generation. Ordinary buff +100%, dangerous buff +200%, curse -25%; additive and persistent for remaining adventure. Show net value and individual contributions on hover. Two dangerous buffs to same attribute = 500% base; two curses = 50% base; ordinary buff plus curse = 175% base. No incoming damage adventure modifier. Preserve across encounters; clear on new adventure. Enemy maximum Sanity is independent of player modifiers.

## 7. Tooltips and battle log
Hover card displays name, class/family, card type, base/effective cost, description, conditional requirements and relevant status interactions. Use existing card data; do not duplicate numerical definitions in renderer. Hover status displays owner, effect, value, trigger, expiration and restrictions. Clamp tooltip bounds to canvas, wrap long text and avoid obscuring critical controls; hide stale tooltip when target disappears or phase changes. Keep hover available for unaffordable cards. Log successful card plays, energy changes, damage/healing/armor, status applications/expiration, replications, periodic ticks, discards (without revealing hidden enemy identities), phase transitions and terminal result. Use actual engine events once, not per frame. Bound log size and wrap/scroll long entries. Distinguish damage from armor absorption and prevented effects.

## 8. Layout and integration
Keep 1000 × 650 canvas and existing visual identity. Place compact status groups near corresponding combatants; exact positions and icon art are implementation choices. Handle worst-case simultaneous statuses using wrapping, bounded panels or inspectable overflow, not off-canvas text. Keep hand, enemy portrait, Sanity bars, End Turn, discard controls and settings reachable. Test long names and high stack counts. Preserve cursor and drag behavior; hover must not intercept valid card drops. Settings overlay must take input priority and remain readable across brightness range; closing it restores current phase and values. Result screen takes priority over combat controls; coordinate with adventure completion owner. Test mode and tutorial must remain usable and not award progression.

## 9. Acceptance tests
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

## 10. Tasks and definition of done
| Task | Hours |
|---|---:|
| Numerical Sanity displays and combatant statistics | 2 |
| Buff/debuff indicators, stacks and values | 5 |
| Hover descriptions and adventure effects | 4 |
| Dynamic interface updates and testing | 4 |
| Total | 15 |

- [ ] All acceptance tests pass or blockers are explicitly documented before review.
- [ ] Coordinate status/phase contract with #39 and AI, pathing, achievements, settings and QA owners.
- [ ] No duplicate rules engine, hidden information leak or regression of existing interactions.
- [ ] Contribute automated tests toward sprint-wide >=90% non-GUI coverage; report measured coverage, not just test count.
- [ ] Fix relevant style errors; commit and push reviewed code and tests; demonstrate exact pushed commit.

## Open implementation details
Icon artwork, precise panel placement and overflow design are intentionally left to the developer within the layout constraints. Damage rounding, flat modifier ordering and Leeching Poison refresh behavior follow the final combat-engine decision in #39; do not invent alternate UI semantics. The source archive excludes binary artwork, so visual asset availability must be checked locally.
