# Sprint 5 Review and Retrospective

## Team and Sprint Information

| Field | Your answer |
| --- | --- |
| Team name | Whimsy & Woe (fa26_cs345_team03) |
| Team members | Mike, Rene, Sammy, Julian, Jacob |
| Sprint | Sprint 5 |
| Sprint dates | 2026-12-07 to 2026-12-11 |
| Scrum Master for this sprint | Michael Karapcik |
| Sprint Goal (copied exactly from your Sprint Plan) | Complete and validate the integrated territory adventure experience, from class and deck selection through combat, risk events, boss victories and permanent rewards. Demonstrate functional settings, enemy artwork and music on the exact committed and pushed build. |

# Part 1: Sprint Review

## 1.1 Product Increment

| Field | Your answer |
| --- | --- |
| Commit ID of the demonstrated product | 96325a25459272998fac624b14fe9fe6c1edcb89 (sprint-close commit; demo match pending verification) |
| Link to the commit on GitHub | https://github.com/chaoaj/fa26_cs345_team03/commit/96325a25459272998fac624b14fe9fe6c1edcb89 |
| Production URL | https://chaoaj.github.io/fa26_cs345_team03/ |
| Team member giving the demo | Michael Karapcik |

## 1.2 "Ready for Review" Checklist

- [ ] All of our tasks are marked done in GitHub Projects
- [ ] All of our Sprint Backlog Items meet their acceptance criteria
- [x] All of our code is committed and pushed to GitHub
- [ ] The production URL loads the same version we will demonstrate (we refreshed it after the last push)
- [ ] The commit ID above matches the commit we are demonstrating
- [ ] Our demo person has the product loaded and ready to go

The integrated game code is committed and pushed.
Final deployment identity and remaining acceptance
criteria have not been fully verified.

## 1.3 Sprint Backlog Results

| # | Sprint Backlog Item | GitHub issue | Story points | All acceptance criteria met? | Final status |
| --- | --- | --- | ---: | --- | --- |
| 1 | Combat System | [#39](https://github.com/chaoaj/fa26_cs345_team03/issues/39) | 23 | No | Not done |
| 2 | Combat Interface | [#40](https://github.com/chaoaj/fa26_cs345_team03/issues/40) | 7 | No | Not done |
| 3 | Enemy AI | [#41](https://github.com/chaoaj/fa26_cs345_team03/issues/41) | 8 | Reported complete | Done |
| 4 | Adventure Pathing | [#42](https://github.com/chaoaj/fa26_cs345_team03/issues/42) | 13 | Reported complete | Done |
| 5 | Adventure Completion | [#43](https://github.com/chaoaj/fa26_cs345_team03/issues/43) | 7 | Reported complete | Done |
| 6 | Achievements | [#44](https://github.com/chaoaj/fa26_cs345_team03/issues/44) | 13 | Reported complete | Done |
| 7 | Settings | [#45](https://github.com/chaoaj/fa26_cs345_team03/issues/45) | 8 | Reported complete | Done |
| 8 | Boss Soundtracks | [#46](https://github.com/chaoaj/fa26_cs345_team03/issues/46) | 8 | Reported complete | Done |
| 9 | Boss Card Artwork | [#47](https://github.com/chaoaj/fa26_cs345_team03/issues/47) | 13 | Reported complete | Done |
| 10 | Gameplay Testing | [#48](https://github.com/chaoaj/fa26_cs345_team03/issues/48) | 5 | No | Not done |
| | **Totals** | | **105** | | **70 completed** |

Seven of the ten planned backlog items were closed,
representing 66.7% of the planned story points.
Closed issues are counted as completed for sprint
reporting, but final regression validation remains
outstanding.

### Final Burn-Up Results

| Date | Completed points | Remaining points | Total scope |
| --- | ---: | ---: | ---: |
| December 7 | 13 | 92 | 105 |
| December 8 | 21 | 84 | 105 |
| December 9 | 21 | 84 | 105 |
| December 10 | 29 | 76 | 105 |
| December 11 | 70 | 35 | 105 |

Verified against the GitHub Projects Sprint 5 Burn Up chart.

### Items Not Completed

**#39 - Combat System (23 story points)**

The complete combat lifecycle and its acceptance
criteria have not been fully satisfied. Remaining
validation includes turn transitions, card retention,
discarding, energy resets, status effects, and
integration with the other gameplay systems.

**#40 - Combat Interface (7 story points)**

The combat interface requires additional integration
and validation of dynamic statistics, status effects,
tooltips, phase indicators, and combat feedback.
Completion depends partly on the final combat system.

**#48 - Gameplay Testing (5 story points)**

Comprehensive gameplay testing has not been completed.
The four class playthroughs, final regression testing,
deployment verification, and measured 90% non-GUI
coverage target remain outstanding.

The team is aware of the complications and delays.
These three issues will carry over into Sprint 6.
Specific remaining implementation details will be
confirmed with their respective owners.

## 1.4 Sprint Scope

**Did the Sprint Backlog stay the same as it was at Sprint Planning?** Yes.

No backlog items were added or removed during Sprint 5.

The loading screen (#38) remains unfinished from
Sprint 4 and was explicitly excluded from the
committed Sprint 5 scope.

## 1.5 Sprint Goal

**Did we meet our Sprint Goal?** Partly.

We implemented enemy AI, adventure progression,
result screens, achievements, settings, boss artwork,
and unique boss soundtracks. However, combat completion,
interface integration, and comprehensive gameplay
validation still require additional work.

## 1.6 Known Bugs

| Bug | Show-stopper? | GitHub issue |
| --- | --- | --- |
| Loading screen remains unfinished | No | #38 |
| Missing Restart Path and End Adventure settings controls following pathing changes; Julian will resolve this regression in Sprint 6 | No | Related to #45; follow-up issue pending |

No show-stopper bugs were reported during the sprint
review. Additional defects may be identified during
final gameplay testing.

# Part 2: Sprint Retrospective

## 2.1 Close Out the Sprint in GitHub Projects

- [ ] Every task we completed is marked done
- [x] Every completed Sprint Backlog Item is moved to the **Done** (Closed) column, and its issue is closed
- [x] Every unfinished item is left open with a comment explaining what is left
- [ ] The sprint is finished in GitHub Projects

Seven completed backlog issues are closed and marked
Done in GitHub Projects. All unfinished issues remain
open with carryover comments. Final sprint transition
is pending.

## 2.2 Retrospective: More Of, Less Of, Same As

### More Of

- Communication and regular progress updates between team members.
- Integration and regression testing throughout the sprint.
- Helping team members complete outstanding tasks.

### Less Of

- Leaving integration until the end of the sprint.
- Allowing unfinished tasks to accumulate.
- Delaying comprehensive gameplay testing.

### Same As

- Detailed technical documentation and acceptance criteria.
- Clear ownership of individual development tasks.
- Collaboration and automated testing of individual systems.

## 2.3 Team Summary

Overall, Sprint 5 resulted in significant progress
toward completing Whimsy & Woe. We completed seven
of our ten backlog items, representing 70 of our
105 planned story points.

Any and all complications or delays are known to
the team. We have all agreed to ensure that the
remaining work gets completed over the weekend
and throughout next week so that our game is fully
finished by the end of Sprint 6.

Our next sprint will focus on completing the combat
system, resolving remaining issues, balancing gameplay,
finishing visual improvements, and validating the
entire game.

Sprint 6 will begin with 38 story points of carryover
work: 35 from Sprint 5 and three from Sprint 4.

## 2.4 Retrospective Meeting Record

| Field | Your answer |
| --- | --- |
| Date of retrospective meeting | 2026-12-11 |
| Team members present | Mike, Jacob, Julian, Rene |

# Part 3: Self-Check Before Submitting

| Grading question | Our answer |
| --- | --- |
| Is our sprint identical to what we started with? | Yes |
| Did we complete our tasks? | Partly |
| Did we complete our backlog items, as shown by their acceptance criteria? | Partly |
| Did we meet our Sprint Goal? | Partly |
| Is our code committed and pushed? | Yes, integrated game code |
| Is our code free of large show-stopper bugs? | Yes, none known |
| Did we write a reasonable retrospective (2–3 items in each category)? | Yes |
| Did we write a thoughtful summary of our sprint? | Yes |
