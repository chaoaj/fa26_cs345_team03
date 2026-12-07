# Complete Adventure Pathing, Territory Progression, and Risk Events

**Sprint:** 5 | **Owner:** Julian (JuJulaw) | **Story points:** 13 | **Estimate:** 27 hours

## Objective
Deliver a complete playable branching adventure for each of the seven territories. A territory is one independent run, not a checkpoint in a single seven-boss run. Players choose a class and unlocked territory, navigate encounters, optionally accept risky deals, and defeat the territory boss. Permanent profile progression survives the end of a run; temporary effects never do.

Coordinate with #39 (combat lifecycle), #40 (status displays), #41 (enemy AI), Sammy's adventure results issue and Mike's achievements/settings issues. Do not implement separate competing reward or combat engines.

## Existing implementation and migration
Baseline: Sprint 4 commit `9fce30c`, inspected in the supplied source archive. `dev/pathing.js` contains `PATH_BOSS_ROUTES`, `PATH_NODES`, `pathCreateRun`, `pathNormalizeRun`, `pathPersistRun`, `pathOpen`, `pathLaunchCombat`, `pathStartNewRun`, `pathSelectBossRoute`, `pathAvailableNodes`, `pathDrawEffects`, `pathDrawEncounter`, `pathResolveCurrentEncounter`, `pathCancelEncounter`, and `pathMousePressed`. Preserve the working map, visual theme, route identities and navigation where compatible.

The current map starts at `start`, branches to `forest-guard` or `moonwell`, then to `old-shrine`, `rootbound-scouts`, `withered-grove` or `corrupted-pack`, and converges at `forest-boss`. A route can encounter at most two event nodes. Existing events use two fixed flat Sanity outcomes with a 50/50 roll. Existing combat launch constructs a list of named minions with 100 maximum Sanity and a 0.65 multiplier. Existing `pathOpen` persists a retry node on loss/abandonment. These are superseded by the rules below. `dev/combat/sketch.js` already consumes path Sanity modifiers during initialization; extend the integration to all four attributes. `dev/profiles.js` owns profile persistence. The existing URL handoff to `combat/combat_testing.html` may remain, provided encounter identity and state are validated and no stale result can advance a new run.

## Territory selection and permanent progression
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

### Adventure achievement integration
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

## Run initialization and branching
- Begin a fresh run only after a valid class, equipped legal deck, profile and unlocked territory are selected. Snapshot the deck for the run. Base player Sanity is 100; no inherited armor, energy, combat statuses or adventure modifiers.
- Preserve the branching map structure where possible. Only children of the current resolved node are selectable; completed or bypassed branches cannot be revisited for extra rewards. Inspecting an available node does not complete it.
- Use territory-specific background, boss identity, minion identity and encounter descriptions. Replace misleading plural enemy descriptions if only one enemy is fought at a time. Retain existing backgrounds rather than requiring new art.
- At most two event opportunities on any traversed route. A declined event becomes a minion encounter rather than a free passage. Advance only after a successful encounter or a resolved nonfatal accepted event.
- A minion victory returns to the map with the next legal choices. Boss victory completes the territory and hands off to the results screen. Player defeat or fatal event terminates the entire run; no checkpoint retry.
- No active adventure save/resume feature. If the current separate-page architecture needs temporary storage for navigation, distinguish it from permanent profile progression and reject stale or invalid sessions. Do not resume a run from the main menu after abandonment or a fresh application session.

## Minion encounters
Every territory uses its corresponding minion and boss deck from #41. Each minion has fixed 150 maximum and starting Sanity, independent of player adventure modifiers. Its deck has 40 cards (20 combat and 20 energy), hand size seven, and at most one combat card played per turn. No separate custom minion cards or player-card mixtures.

At encounter initialization select Incomplete Corruption once: 25%, 50%, or 75% effectiveness, equally likely. Preserve the selected value throughout that encounter. Scale direct damage, periodic damage and healing once before ordinary additive damage modifiers; do not scale energy generation/costs, status stack applications, durations, thresholds, armor, spikes or flight. The combat engine owns numerical application; pathing passes identity and the chosen multiplier and never reapplies it. Show the multiplier through #40. New encounters roll independently; rendering or opening a panel must not reroll an existing encounter.

## Event generation and player choice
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

## Adventure modifier arithmetic and lifecycle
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

## Combat handoff and lifecycle contracts
- Pass selected profile, class, deck snapshot/reference, territory, run ID, encounter ID, enemy identity, minion effectiveness if applicable, and current adventure effects to combat initialization. Validate the handoff against the active run; do not trust arbitrary URL values as proof of victory or ownership.
- Combat returns exactly one terminal result for the matching encounter. Minion victory resolves that node; boss victory triggers permanent progression and completion. Loss or abandonment terminates the run, not a retry node.
- Settings restart cancels pending actions and creates a fresh run of the same class/territory/deck; End Adventure returns to main menu. Sammy owns terminal screens and Mike owns settings controls; use shared lifecycle functions.
- Ensure navigation, refresh, back button, stale callbacks and repeated clicks cannot replay an already processed reward. Preserve permanent achievements earned during combat even if the player later loses.
- Use existing path/combat music and territory backgrounds. Boss soundtrack selection is handled separately. No new music or art required in this issue.

## Acceptance tests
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

## Task breakdown and definition of done
| Task | Hours |
|---|---:|
| Branching structure, encounter selection, event text | 8 |
| Connect combat encounters | 4 |
| Adventure modifiers and expiration | 9 |
| Return to path and new run initialization | 3 |
| Automated testing | 3 |
| Total | 27 |

All acceptance criteria pass or unresolved failures are explicitly reported. Coordinate shared interfaces with Rene, Sammy and Mike; Jacob validates integrated gameplay. Add deterministic non-GUI tests and contribute to the team target of at least 90% non-GUI coverage. Fix style errors in changed code, document test commands and results, commit and push to the team repository. Do not expand scope after sprint start without team/instructor process. Exact narrative wording, attribute-selection distribution, rounding and the existing multi-minion group encounter count require coordination; this issue does not silently impose new balance rules for them.
