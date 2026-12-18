# Sprint 6 — Bear Playtest Report

**Tester:** Renco<br>
**Issue:** #52<br>
**Dates:** December 12–18, 2026

## 1. Test setup

- Date/time: Dec 17, 2026, ~7:15 PM to 9:40 PM (restarted on a fresh profile ~7:53 PM)
- Commit SHA: 40af464. Commit 90ae7f1 (new adventure balance) was pushed during testing, but the values seen in play (e.g. Rabbit 600 Sanity, Spiky Beast 500, +100%/+200% Max Sanity events) match the old balance, so all fights were played on the pre-90ae7f1 balance. The code behind Defects 1 and 2 is unchanged on 4ab73e0 (current main)
- Browser / OS: Safari / macOS
- Local or deployed URL: https://chaoaj.github.io/fa26_cs345_team03/dev/index.html (playthrough); automated tests run locally (dev/classIntegrationTests.html)
- Disposable fresh profile: BearTest1 (new profile, Bear class)
- Starting deck (card names and copies, or linked evidence): Forest Guardian starter: Swipe x3, Bite x3, Claw x3, Bear Hug x3, Thick Hide x3, Charge x3, Maul x2; Basic Energy x5, Double Energy x5, Vital Energy x4, Recovery Energy x3, Fierce Energy x2, Protective Energy x1
- Combat / Energy counts and unique combat count: 20 combat / 20 Energy, 7 unique combat cards
- Total testing time: ~2.5 hours of play, plus automated fixture runs

Use natural progression with a legal 40-card starting deck (10–30 combat, 10–30 Energy, at least four distinct combat cards). Record changes and unlocks. Use separate fixtures for rare or locked-card checks; do not count fixture victories as natural progression. Mark each check Pass, Fail, Blocked or Not Tested. Record evidence and do not treat blank fields as passes.

## 2. Boss encounters

Record every attempt in the attempt log below; summarize successful attempts here. Difficulty: 1 = trivial, 5 = fair challenge, 10 = nearly impossible.

| Boss | Attempts | Outcome | Winning turns | Remaining/max Sanity | Difficulty /10 | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Bear | 2 | Won (try 2) | 15 | 138/300 | 6 | Observed in play |
| Owl | 1 | Won | 12 | 187/300 | 4 | Observed in play |
| Deer | 1 | Won | 20 | 321/400 | 3 | Observed in play |
| Spiky Beast | 1 | Won | 19 | 500/500 | 2 | Observed in play |
| Bird | 1 | Won | 25 | 500/500 | 5 | Observed in play |
| Rabbit | 1 | Won | 23 | 139/300 | 6 | Observed in play |
| Wolf | 1 | Won | ~40 | 500/500 | 3 | Observed in play |

### Attempt log (add rows as needed)

| Boss / territory | Attempt | Deck version | Buffs / curses | Turns | Outcome / reason | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Corrupted Bear | 1 | Starter | Max Sanity -25% (75) | 8 | Lost 0/75, boss 264/500. Decay reached 14 (14 damage per round), plus Healing -50% and Next Armor -50% | Observed in play |
| Corrupted Bear | 2 | Starter | Max Sanity +200% (300), Damage -25% | 15 | Won 138/300. Unlocked Bleeding Energy and Lacerate mid-fight | Observed in play |
| Corrupted Owl | 1 | Modified (changed after each new card unlock; exact changes not recorded) | Max Sanity +200% (carried over; Damage -25% curse cleared) | 12 | Won 187/300. Boss ended with Exhaustion 70 | Observed in play |
| Corrupted Rabbit | 1 | Modified (changed after each new card unlock; exact changes not recorded) | Max Sanity +200%, Healing +200% | 23 | Won 139/300. Long fight, Leeching Poison 14 on player at end | Observed in play |
| Corrupted Deer | 1 | Modified (changed after each new card unlock; exact changes not recorded) | Max Sanity +300% total (400) | 20 | Won 321/400. Boss self-healing dragged the fight out | Observed in play |
| Corrupted Spiky Beast | 1 | Modified (changed after each new card unlock; exact changes not recorded) | Max Sanity +400% total (500), Damage -25% | 19 | Won 500/500 with 43 Armor; took no net damage | Observed in play |
| Corrupted Bird | 1 | Modified (changed after each new card unlock; exact changes not recorded) | Max Sanity +400% (500), Armor +100% and Armor -25% (two events) | 25 | Won 500/500. Bird kept healing and using Flight for many turns, so direct attacks did nothing; won by stacking Bleed to 25 (Defect 2) | Observed in play |
| Corrupted Wolf | 1 | Modified (changed after each new card unlock; exact changes not recorded) | Max Sanity +400% (500) | ~40 | Won 500/500 with 167 Armor; player ended at full Sanity (Decay 2, Corruption 50 on player) | Observed in play |

## 3. Minion encounters

Record encountered corruption percentages; use additional rows for repeats. Do not claim all corruption variants tested unless verified.

| Minion identity | Corruption % | Outcome | Turns | Remaining/max Sanity | Difficulty /10 | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Bear (Hollowclaw) | 25% | Won | 7 | 99/100 | 1 | Took 1 damage total. Minion attacks mostly deal 0 at 25% (see Defect 1). Automated fixture (25/50/75%): 6/6 won, lowest 90/100 |
| Owl (Duskwatch) | 25/50/75% (fixture only) | Won 6/6 | 4-6 | 67/100 lowest | - | Automated fixture on 40af464, 2 seeds per level, not natural progression |
| Deer (Withered Fawn) | 25/50/75% (fixture only) | Won 6/6 | 3-11 | 74/100 lowest | - | Automated fixture on 40af464, not natural progression |
| Spiky Beast (Thornback) | 25/50/75% (fixture only) | Won 6/6 | 4-7 | 85/100 lowest | - | Automated fixture on 40af464, not natural progression |
| Bird (Blighted Songbird) | 25/50/75% (fixture only) | Won 6/6 | 6-19 | 86/100 lowest | - | Automated fixture on 40af464, not natural progression |
| Rabbit (Shadowfoot) | 50% | Won | 6 | 289/300 | 2 | Leeching Poison applies and ticks correctly. Automated fixture (25/50/75%): 6/6 won, lowest 70/100 |
| Wolf (Duskfang) | 25/50/75% (fixture only) | Won 6/6 | 4-5 | 71/100 lowest | - | Automated fixture on 40af464, not natural progression |

## 4. Class mechanics

| Check | Status | Expected / actual and evidence |
| --- | --- | --- |
| One-Energy combat costs | Pass | No incorrect card costs seen in play; all Bear combat cards are defined at 1 Energy and the automated runs assert correct payment |
| Armor generation, absorption and persistence | Pass | Armor persisted across turns (43 vs Spiky Beast, 167 vs Wolf) and absorbed damage before Sanity |
| Bleed ticks and decrement | Pass (ticks) / decrement not counted | Log showed "Enemy took 9 from bleed" and "13 from bleed"; Bleed stacked to 25 vs Bird. The 1-per-round decrement was not counted by hand |
| Healing and maximum Sanity cap | Pass (cap) / Not verified (Healing +200%) | Sanity never exceeded max (500/500). Healing +200% buff effect not confirmed visually |
| Primal Fury consumption | Not Tested | Locked: requires 50 enemy defeats |
| Winter Slumber phase termination | Not Tested | Locked: requires 10 wins at full Sanity |
| Counter Claw trigger | Not Tested | Locked: requires 25 kills with Armor remaining |
| Crushing Claws bleed consumption | Not Tested | Locked: requires defeating a boss with Bleed damage |

## 5. Shared mechanics and progression

| Check | Status | Evidence / notes |
| --- | --- | --- |
| Legal deck and seven-card hand | Pass | Starter deck legal (20/20, 7 unique); modified decks were equipped through the deck builder, which validates them; fights started with a 7-card hand, also asserted by the automated runs |
| Energy generation, spending and round reset | Pass | No issues in play; automated runs check payment and reset |
| Discard, retain and redraw | Pass | Hand refilled to 7 each round; enemy deck reshuffles discard and refills to 7 |
| Armor, healing and periodic damage | Pass with defect | Decay, Leeching Poison and Bleed tick correctly; minion damage rounds to 0 at 25% (Defect 1) |
| Enemy AI and visible status effects | Fail | Status tags display correctly. Defect 1 (minions) and Defect 2 (Bird loop). Bosses play at most one attack per turn |
| Territory gates and distinct boss victories | Pass | All 7 bosses defeated; Woodland Protector and Into the Darkness gates unlocked |
| Victory, defeat, restart and abandonment | Pass / abandonment Not Tested | Victory and defeat screens work, New Path restarts after defeat. Run from Battle not tested |
| Achievements, card unlocks and profile persistence | Pass / persistence Not Tested | 12 achievements unlocked naturally with popups (section 6). The defeat screen says unlocks remain, but no unlocks existed yet at that defeat, and browser reload was not tested |
| Card readability, artwork, audio and settings | Partial | No missing art; console only showed a favicon 404 and Safari "Source Map loading errors", neither affecting gameplay. Audio and settings not tested |

## 6. Deck changes and rewards

| Encounter / date | Achievement or card unlocked | Deck change and reason | Effect on gameplay |
| --- | --- | --- | --- |
| Bear boss try 2 / Dec 17 | Bleeding Energy, Lacerate (Bleed damage achievements) | Deck changed after each new card unlock (exact changes not recorded) | Deck got stronger as the run progressed |
| Bear territory / Dec 17 | Iron Resolve (energy card: 2 Energy + 15 Armor) | Available for deck changes | See above |
| Owl territory / Dec 17 | Steady Energy (100 cumulative Armor) | Available for deck changes | See above |
| Rabbit, Deer, Spiky Beast, Bird territories / Dec 17 | Beyond the Shadows, Fallen Divinity, Woodland Protector, Breaking the Carapace, Silencing the Song, Into the Darkness (boss and gate achievements) | None | Gates opened advanced and final territories |
| Spiky Beast and Bird bosses / Dec 17 | Fortified Energy (40 Armor at once), Unbreakable (500 cumulative Armor) | Available for deck changes | See above |

## 7. Gameplay questions

1. Was the starting deck sufficient to defeat the first boss?

   Answer: Not on the first try (lost with a -25% Max Sanity curse). Won the second try with a +200% Max Sanity event buff.

2. Which cards were most useful and why?

   Answer: Maul. 16 damage, or 24 against a Bleeding enemy, so it combos with Claw.

3. Which cards felt weak or unnecessary?

   Answer: Swipe. 8 damage with no effect, while Bite costs the same and deals 12.

4. How often did Energy shortages prevent intended plays?

   Answer: Rarely.

5. Did class mechanics reward strategy or encourage repetitive play?

   Answer: Bleed + Maul rewarded setup.

6. Were achievements unlocked at a reasonable pace?

   Answer: Yes, for the most part. Some were a bit uneven.

7. Did unlocked cards improve your deck?

   Answer: Yes, my deck was getting stronger as I progressed through the game.

8. Were enemy mechanics understandable without documentation?

   Answer: Mostly. Bird Flight was confusing and frustrating at first.

9. Which encounters felt unfair, too easy or excessively long, and why?

   Answer: Too easy: minions and, on the old balance, Spiky Beast and Wolf (won at full Sanity). Too long: Bird (25 turns, Flight loop) and Wolf (~40 turns). Hardest: first Bear boss.

10. Were there visual, audio, interface or progression problems?

   Answer: No, there were not.

11. What changes would improve the class without making other classes obsolete?

   Answer: Including more class-specific abilities that are more distinct from others.

## 8. Experience ratings

1 = poor, 5 = adequate, 10 = excellent; difficulty uses the encounter scale above.

| Category | Rating /10 | Reason |
| --- | --- | --- |
| Enjoyment | 7 | Fun overall |
| Class balance | 6.5 | Too strong late game on the old balance |
| Strategic depth | 7 | Bleed + Maul combos; late fights repetitive |
| Deck building | 9 | Unlocked cards could be added to strengthen the deck as the run progressed |
| Enemy variety | 7 | Bosses differ; all maps share one layout |
| Achievement progression | 6 | Bleed unlocks fast, Primal Fury/Counter Claw very slow |
| Combat readability | 7 | Clear status tags and log; Bird Flight unclear |
| Artwork and presentation | 8.5 | Distinct boss art and backgrounds |
| Overall difficulty | 4.5 | Too easy after the first boss (old balance) |
| Replayability | 6.5 | Fun but low challenge |

## 9. Defects (repeat for each bug)

### Defect 1

- Title / severity (P0–P3) / related issue: Minions deal almost no damage at 25% corruption / P2 / #41
- Commit, browser, profile, deck and encounter: 40af464, Safari/macOS, first Bear test profile (before the restart), starter deck, Hollowclaw at 25%
- Preconditions and steps to reproduce: Enter a minion fight at 25% and end turns
- Expected result: Minion attacks deal meaningful damage
- Actual result: Damage uses Math.floor(amount x scale), so 2-3 damage hits become 0; Hollowclaw kept playing Festering Claws (2 x 25% = 0) and Decay was absorbed by Armor. Player stayed at 99-100/100
- Frequency and evidence (screenshot/log): 2 of 2 logged Hollowclaw fights (100/100 with Decay 12, and 99/100); fixture runs (Bear won 42/42 minion fights); Michael's automated benchmark (docs/sprint6/08_AutomatedCombatTestingAndBalance.md) reports 8,385 of 8,400 minion victories across all classes
- Owner / fix commit / retest status: Julian (#41, minion scaling commit 58fe545). Code unchanged on 4ab73e0, not retested in play. Suggested fix: minimum 1 damage or round up

### Defect 2

- Title / severity (P0–P3) / related issue: Corrupted Bird heal + Flight loop below 50% Sanity / P2 / #41
- Commit, browser, profile, deck and encounter: 40af464, Safari/macOS, BearTest1, modified deck (changed after card unlocks), Corrupted Bird boss
- Preconditions and steps to reproduce: Bring the Bird below 50% Sanity and attack with direct damage
- Expected result: Greed eventually stops healing and Flight so the fight can end
- Actual result: Observed: the Bird kept healing and using Flight for many turns, direct attacks did nothing, and only Bleed ended the fight after 25 turns. Likely cause in code: corruptedBirdHealAndFly only applies Greed when the Bird heals above 50% Sanity, so below 50% nothing stops it from healing and flying again
- Frequency and evidence (screenshot/log): 1 of 1 Bird fights; Bleed reached 25 by the end of the fight
- Owner / fix commit / retest status: #41 (Julian); Bird ability code by Michael. Greed logic unchanged on 4ab73e0, where the Bird now has 1000 Sanity; not retested in play. Suggested fix: apply Greed after any heal or limit consecutive Flights

## 10. Final recommendations

- Top three improvements:
  1. Minion hits deal at least 1 damage (Defect 1)
  2. Fix the Bird heal + Flight loop (Defect 2)
  3. Play-test late bosses on the new balance (90ae7f1); on the old balance Bear finished Spiky Beast, Bird and Wolf at full Sanity
- Proposed card changes (current value, proposed value, rationale): Swipe 8 damage -> 10, since Bite deals 12 for the same cost
- Unresolved bugs or untested cases: Defects 1-2 unresolved. Not tested: playthrough on the new balance, locked cards (Primal Fury, Winter Slumber, Counter Claw, Crushing Claws), Run from Battle, reload persistence, audio, settings, Healing +200% effect
- Final tested commit: Playthrough on the pre-90ae7f1 balance (40af464); Defects 1-2 code-checked (not replayed) on 4ab73e0
- Release readiness (Ready / Ready with limitations / Not ready): Ready with limitations
- Reason: Full Bear playthrough works end to end with no crashes, and all 7 bosses can be beaten. Remaining issues are weak minions, the Bird stall and balance that needs re-checking on the new version, none of which block play
