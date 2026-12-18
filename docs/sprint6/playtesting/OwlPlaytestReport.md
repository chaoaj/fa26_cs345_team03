# Sprint 6 — Owl Playtest Report

**Tester:** Julian<br>
**Issue:** #53<br>
**Dates:** December 12–18, 2026

## 1. Test setup

- Date/time:
- Commit SHA:
- Browser / OS:
- Local or deployed URL:
- Disposable fresh profile:
- Starting deck (card names and copies, or linked evidence):
- Combat / Energy counts and unique combat count:
- Total testing time:

Use natural progression with a legal 40-card starting deck (10–30 combat, 10–30 Energy, at least four distinct combat cards). Record changes and unlocks. Use separate fixtures for rare or locked-card checks; do not count fixture victories as natural progression. Mark each check Pass, Fail, Blocked or Not Tested. Record evidence and do not treat blank fields as passes.

## 2. Boss encounters

Record every attempt in the attempt log below; summarize successful attempts here. Difficulty: 1 = trivial, 5 = fair challenge, 10 = nearly impossible.

| Boss | Attempts | Outcome | Winning turns | Remaining/max Sanity | Difficulty /10 | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Bear |  |  |  |  |  |  |
| Owl |  |  |  |  |  |  |
| Deer |  |  |  |  |  |  |
| Spiky Beast |  |  |  |  |  |  |
| Bird |  |  |  |  |  |  |
| Rabbit |  |  |  |  |  |  |
| Wolf |  |  |  |  |  |  |

### Attempt log (add rows as needed)

| Boss / territory | Attempt | Deck version | Buffs / curses | Turns | Outcome / reason | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |

## 3. Minion encounters

Record encountered corruption percentages; use additional rows for repeats. Do not claim all corruption variants tested unless verified.

| Minion identity | Corruption % | Outcome | Turns | Remaining/max Sanity | Difficulty /10 | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Bear |  |  |  |  |  |  |
| Owl |  |  |  |  |  |  |
| Deer |  |  |  |  |  |  |
| Spiky Beast |  |  |  |  |  |  |
| Bird |  |  |  |  |  |  |
| Rabbit |  |  |  |  |  |  |
| Wolf |  |  |  |  |  |  |

## 4. Class mechanics

| Check | Status | Expected / actual and evidence |
| --- | --- | --- |
| Insight accumulation and persistence | Pass | Fixture (`dev/owlTests.html`): gains add (25 + 75 = 100), no cap (400%), and 60% Insight is unchanged after two real rounds. |
| Two-cost cards do not consume Insight | Pass | Fixture (`dev/owlTests.html`): at 0/99/100/101/250% a 2-cost hit gets no bonus and keeps Insight; checked for every 2-cost Owl card. |
| Three-cost eligibility at and above 100% | Pass | Rule is **at or below** 100% (Sprint 5 spec, line 91), not "at and above" as this row says. Fixture (`dev/owlTests.html`): 99% and 100% get the bonus and consume; 101% and 250% get no bonus and keep Insight. |
| Four-plus-cost Insight consumption | Pass | Fixture (`dev/owlTests.html`): 4-cost attacks get the bonus and consume at 0/99/100/101/250%. Calculated Assault +20 only at exactly 100%; Fatal Descent +20 only above 100%. |
| Perfect Foresight preservation | Pass | Fixture (`dev/owlTests.html`): +100 only below 100% (40 to 140, 99 to 199, 150 stays 150). The flag survives 2-cost and ineligible 3-cost hits, preserves exactly one eligible attack (still with the full bonus), and the next one consumes. Played through the real engine: 5 energy spent, +100 Insight. |
| Energy availability and burst damage | Fail, then fixed | Every Owl card costs 2–5, but 13 of the 20 starter energy cards give only +1. Automated fights showed turns with one +1 card and no possible attack (see defect 1). After the fix: 0 idle turns in 21 boss fights. 5-cost Perfect Foresight is affordable from three starter energy cards (Double + Double + Basic). |

## 5. Shared mechanics and progression

| Check | Status | Evidence / notes |
| --- | --- | --- |
| Legal deck and seven-card hand | Pass (automated) | Mike's class integration tests: Owl starter deck is legal (40 cards, 20/20), 7-card opening hand, 33 in deck. |
| Energy generation, spending and round reset | Pass (automated) | `combatLifecycleTests.html` (34/34): energy resets each round; costs are paid exactly. New: every round deals enough energy cards for the cheapest attack (defect 1). |
| Discard, retain and redraw | Pass (automated) | `combatLifecycleTests.html`: kept cards stay, refill to 7, discard reshuffled, 40 cards conserved. |
| Armor, healing and periodic damage |  |  |
| Enemy AI and visible status effects | Pass (automated) for AI; visuals not tested | `bossAITests.html` 44/44; every boss acts every turn. Status visuals need a manual check. |
| Territory gates and distinct boss victories |  |  |
| Victory, defeat, restart and abandonment | Pass (automated) | `settingsRegressionTests.html` 13/13 (#50); victory and defeat reached in the automated fights below. |
| Achievements, card unlocks and profile persistence | Pass (automated) | `owlTests.html`: in a real adventure fight Patient Energy is earned at 100%, an exact-100% consumption is counted (101% is not), and Predatory Vision unlocks at 300 Insight generated; all saved to the profile. |
| Card readability, artwork, audio and settings |  |  |

## 6. Deck changes and rewards

| Encounter / date | Achievement or card unlocked | Deck change and reason | Effect on gameplay |
| --- | --- | --- | --- |
|  |  |  |  |
|  |  |  |  |
|  |  |  |  |
|  |  |  |  |

## 7. Gameplay questions

1. Was the starting deck sufficient to defeat the first boss?

   Answer:

2. Which cards were most useful and why?

   Answer:

3. Which cards felt weak or unnecessary?

   Answer:

4. How often did Energy shortages prevent intended plays?

   Answer:

5. Did class mechanics reward strategy or encourage repetitive play?

   Answer:

6. Were achievements unlocked at a reasonable pace?

   Answer:

7. Did unlocked cards improve your deck?

   Answer:

8. Were enemy mechanics understandable without documentation?

   Answer:

9. Which encounters felt unfair, too easy or excessively long, and why?

   Answer:

10. Were there visual, audio, interface or progression problems?

   Answer:

11. What changes would improve the class without making other classes obsolete?

   Answer:

## 8. Experience ratings

1 = poor, 5 = adequate, 10 = excellent; difficulty uses the encounter scale above.

| Category | Rating /10 | Reason |
| --- | --- | --- |
| Enjoyment |  |  |
| Class balance |  |  |
| Strategic depth |  |  |
| Deck building |  |  |
| Enemy variety |  |  |
| Achievement progression |  |  |
| Combat readability |  |  |
| Artwork and presentation |  |  |
| Overall difficulty |  |  |
| Replayability |  |  |

## 9. Defects (repeat for each bug)

- Title / severity (P0–P3) / related issue:
- Commit, browser, profile, deck and encounter:
- Preconditions and steps to reproduce:
- Expected result:
- Actual result:
- Frequency and evidence (screenshot/log):
- Owner / fix commit / retest status:

### Defect 1: New turns could leave the player unable to attack

- Title / severity / related issue: Energy starvation at the start of a round / P1 / #53, #39
- Commit, browser, profile, deck and encounter: e713125, Edge (headless), no profile, Owl starter deck, Corrupted Rabbit seed 201 (also Bear, Owl, Deer, Bird and Wolf with seeds 201 and 202).
- Preconditions and steps to reproduce: Play Owl, end the turn and let the hand refill.
- Expected result: The new hand can pay for at least one attack.
- Actual result: The refill sometimes dealt no energy card, or only one +1 card. Every Owl card costs 2–5, so whole turns passed with no attack (up to 6 idle turns in a fight).
- Frequency and evidence: 39 idle turns across 21 automated boss fights; Owl won only 6 of 21.
- Owner / fix commit / retest status: Julian. Each new round now deals at least one energy card and enough energy cards to pay for the cheapest combat card in hand (`guaranteeEnergyDraw` in `dev/combat/sketch.js`); only cards deeper in the deck are swapped in. Retested: 0 idle turns, Owl won 12 of 21. Covered by 3 tests in `combatLifecycleTests.html`.

### Defect 2: This report template states the three-cost rule backwards

- Title / severity / related issue: Documentation mismatch / P3 / #53
- Actual result: Section 4 says "Three-cost eligibility at and above 100%". The spec and the code say three-cost attacks use Insight at **or below** 100%.
- Owner / fix commit / retest status: Mike (template owner) to confirm the wording. No code change needed.

## 10. Final recommendations

- Top three improvements:
  1.
  2.
  3.
- Proposed card changes (current value, proposed value, rationale):
- Unresolved bugs or untested cases:
- Final tested commit:
- Release readiness (Ready / Ready with limitations / Not ready):
- Reason:


## 11. Automated fixture runs (not natural progression)

These fights were played automatically by the class integration test bot from `dev/classIntegrationTests.html` (full-encounter mode, 50-round limit) using the Owl starter deck. They are balance data only. They do not count as natural progression, and the bot plays more simply than a person (it plays all its energy first and discards one card per turn).

Tested on commit e713125 plus the uncommitted energy fix (defect 1).

### Bosses (seeds 201, 202 and 203)

| Boss | Wins | Turns (win/loss) | Owl Sanity left in wins | Boss Sanity left in losses | Note |
| --- | --- | --- | --- | --- | --- |
| Corrupted Bear | 3/3 | 8–12 | 29–43/100 | none | Fair |
| Corrupted Owl | 2/3 | 7–8 | 18–50/100 | 180/350 | Fair |
| Corrupted Rabbit | 0/3 | 5 | none | 457–557/600 | Too hard for the starter deck: Owl dies in 5 turns after dealing 7–24% of its Sanity |
| Corrupted Deer | 1/3 | 4–8 | 6/100 | 130–283/400 | Hard |
| Spiky Beast | 3/3 | 9–12 | 82–100/100 | none | Easy but slow |
| Corrupted Bird | 3/3 | 7–10 | 35–72/100 | none | Fair |
| Corrupted Wolf | 0/3 | 7–8 | none | 377–588/750 | Final boss; very hard for the starter deck |

Before the energy fix the same 21 fights gave 6 wins and 39 idle turns.

### Minions (seed 301)

| Minion | 25% | 50% | 75% | Turns | Note |
| --- | --- | --- | --- | --- | --- |
| Bear (Hollowclaw) | Won, 96/100 | Won, 90/100 | Won, 84/100 | 3 | |
| Owl (Duskwatch) | Won, 97/100 | Won, 73/100 | Won, 59/100 | 2 | Corruption clearly raises damage |
| Rabbit (Shadowfoot) | Won, 94/100 | Won, 88/100 | Won, 57/100 | 2–4 | |
| Deer (Withered Fawn) | Won, 97/100 | Won, 94/100 | Won, 91/100 | 2 | Very easy |
| Spiky Beast (Thornback) | Won, 98/100 | Won, 87/100 | Won, 73/100 | 12 | Long: 14 attacks for 150 Sanity |
| Bird (Blighted Songbird) | Won, 93/100 | Won, 96/100 | Won, 79/100 | 10–11 | Long: 13–15 attacks for 150 Sanity |
| Wolf (Duskfang) | Won, 96/100 | Won, 90/100 | Won, 85/100 | 2 | Very easy |

All values are Owl Sanity left out of 100.

### Balance concerns for the team (not changed)

Shared boss and minion values were not changed, as #53 requires.

- Corrupted Rabbit (the third territory) beat the starter-deck Owl in every run. A natural playthrough may stall here until unlocked cards are earned.
- The Spiky Beast and Bird minions take 10–12 turns, while the other minions take 2–4.
- The Deer and Wolf minions barely threaten the Owl even at 75% corruption.
