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

