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

