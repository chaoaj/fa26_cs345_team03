# Whimsy & Woe — Automated Combat Testing and Balance

**Author:** Mike Karapcik
**Sprint:** 6
**Date:** December 17, 2026
**Branch:** testing/accelerated-simulation
**Related Issues:** #39, #40, #41, #42, #43, #48, #50, #51, #52, #53, #54

## 1. Objective

Develop a repeatable automated combat testing framework capable of
evaluating all playable classes, bosses, minions, corruption levels,
and adventure preparation choices.

The objective is not to guarantee that every encounter can be won.
Boss encounters should present meaningful difficulty, reward strategic
decision-making, and provide replayability.

## 2. Accelerated Simulation Framework

The combat testing environment supports:

- Seeded random number generation.
- Accelerated combat execution.
- Reusable combat environments.
- Independent encounter resets.
- Deterministic encounter reproduction.
- Class and boss selection.
- Minion identity and corruption selection.
- Experimental deck configurations.
- Configurable boss Sanity.
- Configurable boss damage multipliers.
- Temporary adventure modifiers.
- Optional combat telemetry.

Accelerated execution is restricted to standalone testing.
Normal adventure combat retains its standard presentation and timing.

### Performance Validation

| Configuration | Encounters | Duration |
| --- | ---: | ---: |
| Original full-speed boss matrix | 28 | 2146.078 seconds |
| Initial accelerated boss matrix | 28 | 110.242 seconds |
| Optimized reusable simulation | 28 | 1.664 seconds |

The optimized reusable simulation reproduced the same tested encounter
states, rounds, and actions as the original execution.

Additional validation covered expanded seeds, reversed encounter order,
minions, corruption levels, and mixed encounter sequences.

These timings describe the tested workloads and are not universal
performance guarantees.

## 3. Combat Telemetry

Telemetry is optional and intended for automated testing.

Recorded measurements include:

- Combat rounds and outcomes.
- Card usage and resolved damage.
- Attempted damage and damage absorbed by armor.
- Healing and armor generation.
- Energy generation, expenditure, overflow, and expiration.
- Class-specific mechanics.
- Boss-specific mechanics.
- Enemy actions and combat restrictions.
- Physical card conservation.
- Deck, hand, and discard behavior.

The telemetry benchmark reproduced 11,200 baseline encounters.

| Measurement | Result |
| --- | ---: |
| Encounters | 11200 |
| Victories | 10174 |
| Defeats | 1026 |
| Incomplete encounters | 0 |
| Matching baseline encounter hashes | 11200 |
| Deterministic telemetry repetitions | 112/112 |
| Aggregation groups | 165 |
| Recorded counter types | 340 |
| Recorded ability identities | 265 |

Measured telemetry overhead was approximately 1.03% in the
controlled ABBA benchmark.

Telemetry distinguishes attempted or intermediate damage from
final resolved damage. Intermediate measurements should not
automatically be interpreted as final damage dealt.

## 4. Automated Player Strategies

Three principal strategy categories were evaluated:

- Legacy automated strategy.
- Inexperienced automated strategy.
- Experienced automated strategy.

The experienced strategy considers:

- Available energy and card affordability.
- Damage and lethal opportunities.
- Healing and survivability.
- Enemy status effects.
- Class-specific setup and follow-up abilities.
- Complementary card retention.
- Enemy flight and other defensive mechanics.

Class-specific evaluation includes:

### Bear

Armor generation, healing, damage mitigation, bleed application,
incremental bleed value, and effective survivability.

### Owl

Insight generation and consumption, energy thresholds,
damage efficiency, affordable follow-up attacks, and flight awareness.

### Rabbit

Poison application and refresh, combo generation, energy discounts,
overcharge, and lethal opportunities.

### Wolf

Expected packmate replication, inherited ability effects,
setup synergy, replication reliability, and expected damage.

### Retention Strategy Selection

| Strategy | Boss victories /2800 | Minion victories /8400 |
| --- | ---: | ---: |
| Experienced baseline | 1805 | 8385 |
| Complementary retention V1 | 1995 | 8397 |
| Complementary retention V2 | 1879 | 8394 |

Complementary retention V1 was selected for the final experienced
strategy based on its overall performance.

The retention benchmark measured 33,600 encounters across the
three strategies, excluding additional validation repetitions.

The experienced strategy is a heuristic, not a mathematically
optimal player. It must not be treated as a substitute for human
playtesting.

## 5. Boss Difficulty Targets

Provisional calibration targets:

| Difficulty stage | Target boss victory rate |
| --- | ---: |
| Starting bosses | 85% |
| Intermediate bosses | 60% |
| Final boss | 35% |

Calibration used a tolerance of approximately five percentage points.

Boss victory rate measures success after reaching the boss.
Adventure completion rate includes preparation failures and fatal
events before reaching the boss.

These are distinct measurements.

## 6. Final Boss Configuration

Adventure-specific boss configurations are defined in:

dev/combat/adventureBalance.js

| Boss | Base Sanity | Damage multiplier |
| --- | ---: | ---: |
| Corrupted Bear | 650 | 1.00 |
| Corrupted Owl | 700 | 1.00 |
| Corrupted Deer | 400 | 1.00 |
| Corrupted Rabbit | 350 | 1.00 |
| Corrupted Spiky Beast | 2000 | 1.75 |
| Corrupted Bird | 1000 | 1.50 |
| Corrupted Wolf | 1300 | 1.00 |

Standalone combat retains the original boss definitions unless
an explicit testing override is supplied.

### Boss-Specific Class Modifiers

These modifiers apply only during the corresponding boss encounter.

SAN = maximum Sanity.
DMG = outgoing damage.

| Boss | Bear | Owl | Rabbit | Wolf |
| --- | --- | --- | --- | --- |
| Bear | +10% SAN | None | -60% DMG | -50% DMG |
| Owl | +10% DMG | +10% DMG | -10% DMG | -30% SAN |
| Deer | +25% SAN | None | -20% SAN | -20% SAN |
| Rabbit | +75% SAN | +25% DMG | -20% SAN | -40% SAN |
| Spiky Beast | +10% DMG | +75% DMG | None | -10% SAN |
| Bird | -20% SAN | +75% DMG | None | -40% SAN |
| Wolf | +75% DMG | +50% DMG | None | -40% SAN |

Boss modifiers are temporary encounter effects. They are not
permanently added to the player's profile or adventure effects.

Class-specific calibration evaluated 8,750 encounters.
27 of 28 selected configurations met the calibration tolerance.

Independent reference validation met that tolerance in 17 of
28 matchups. This difference demonstrates the limitations of
calibration using finite seed samples.

## 7. Adventure Preparation

The player can complete two preparation encounters before the boss.

| Preparation outcome | Boss Sanity reduction |
| --- | ---: |
| Minion victory | 15% |
| Successfully resolved nonfatal event | 20% |

Reductions are additive relative to the boss's configured base Sanity.

| Preparation route | Total reduction |
| --- | ---: |
| Two minions | 30% |
| One minion and one event | 35% |
| Two events | 40% |

Declining an event and defeating its minion counts as a minion
victory. Uncompleted encounters grant no reduction.

Completed preparation nodes cannot be counted more than once.

### Event Outcomes

| Event | Blessing | Curse | Fatal outcome |
| --- | --- | --- | --- |
| Ordinary | 60% chance of +25% | 40% chance of -25% | None |
| Dangerous | 60% chance of +50% | 35% chance of -25% | 5% |

Event attributes:

- Maximum Sanity.
- Outgoing damage.
- Healing effectiveness.
- Armor generation.

Ordinary and dangerous offers are generated with equal probability
under the tested event model.

Previously generated saved offers are not explicitly migrated
by this balance change.

## 8. Final Preparation Results

Each route was evaluated using 100 seeds per class and boss
combination, giving 2,800 adventure attempts per route.

| Route | Attempts | Boss reached | Victories | Adventure win rate |
| --- | ---: | ---: | ---: | ---: |
| Two minions | 2800 | 2798 | 1867 | 66.68% |
| Mixed | 2800 | 2728 | 1994 | 71.21% |
| Two events | 2800 | 2652 | 2046 | 73.07% |

The difference between the two-minion and two-event routes
was reduced from approximately 25.67 percentage points
to 6.39 percentage points.

### Final Boss Adventure Completion

| Class | Two minions | Mixed | Two events |
| --- | ---: | ---: | ---: |
| Bear | 29% | 45% | 50% |
| Owl | 26% | 46% | 55% |
| Rabbit | 34% | 50% | 50% |
| Wolf | 27% | 41% | 46% |
| Average | 29% | 45.5% | 50.25% |

The final boss remains easier through event-heavy routes than
the original target.

This configuration is retained as the Sprint 6 balance candidate.
Additional human testing and future balance refinement are recommended.

Route simulations reproduce preparation rules using an automated
driver. They do not individually navigate the production map
interface for every simulated adventure.

## 9. Regression Results

| Suite | Result |
| --- | --- |
| Achievements | 72/72 |
| Adventure | 53/53 |
| Boss AI | 44/44 |
| Card Damage | PASS |
| Combat Interface | 18/18 |
| Combat Lifecycle | 31/31 |
| Settings Regression | 13/13 |
| Class Integration | 28/28 |

Total: 259/259 counted tests, plus the Card Damage suite.

All eight suites passed using combined evidence from the full
regression run and the corrected Adventure rerun.

Three outdated Adventure assertions were corrected following
the initial regression. No production gameplay changes were
made as part of those assertion corrections.

Uncaught JavaScript errors: 0.

### Diagnostic Audit

The regression logs contained:

- 86 standalone missing-profile deck lookup messages.
- Two achievement save failure messages.
- One invalid adventure return message.
- 395 aborted network requests.

The console messages are consistent with standalone testing
and negative-input test conditions.

All reported failed network requests were net::ERR_ABORTED.
Iframe removal and navigation are the likely cause, but each
request was not individually investigated.

These diagnostics are retained in the evidence rather than
reported as a completely clean browser console.

## 10. Production Integration Validation

The Adventure regression verified:

- Effective player maximum Sanity.
- Fresh combat state.
- Minion Sanity remaining at 150.
- Prepared boss Sanity.
- Additive encounter modifiers.
- Isolation of boss-specific modifiers.
- Correct deck snapshot selection.
- Rejection of tampered combat URLs.

The targeted damage scaling check verified all seven boss
configurations, all three minion corruption multipliers,
and the unscaled standalone default.

The damage scaling check exercises the shared scaling helper
and configuration. It does not independently execute every
damaging ability through the production interface.

## 11. Reproduction Environment

- Node.js v26.14.0.
- Playwright 1.66.0.
- Chromium revision 1259.
- macOS development environment.
- Local HTTP server on port 8765.

From the repository root:

    python3 -m http.server 8765 --bind 127.0.0.1

The browser-based test pages are located under dev/.

The evidence directory contains selected machine-readable
summaries and the archived testing scripts.

Raw encounter logs remain in the local QA workspace because
of their size.

## 12. Remaining Limitations

- Automated strategies do not represent every human player.
- Calibration results are sensitive to seeds and deck choices.
- The final boss remains easier on event-heavy routes.
- Experimental Bear decks were evaluated but not adopted.
- The 90% non-GUI coverage target has not been measured.
- Manual artwork, audio, and usability acceptance remains separate.
- Independent class-owner playtesting remains separate.
- Independent QA sign-off under issue #48 remains separate.
- Deployment verification must occur after integration.
- Long-running simulation memory behavior warrants further study.

## 13. Conclusion

The automated combat framework provides repeatable, accelerated
testing across playable classes and enemy configurations.

The selected balance configuration has been integrated into
production adventure combat and passed the recorded regression
and targeted configuration checks.

This report establishes automated testing evidence for the
Sprint 6 candidate. It does not independently certify the
entire game as ready for release.
