# Whimsy & Woe — Sprint 6 Gameplay Specification

**Sprint:** 6

**Dates:** December 12–18, 2026

**Total Sprint Story Points:** 81

## Sprint Objective

Complete, polish, balance, and validate Whimsy & Woe for its final presentation. Verify all four playable classes, seven bosses, minions, artwork, achievements, permanent progression, and adventure settings.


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

