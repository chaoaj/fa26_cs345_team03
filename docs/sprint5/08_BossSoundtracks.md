# Implement Seven Unique Boss Soundtracks and Music Transitions

**Sprint 5 (December 7–11, 2026)** | **Owner:** MikeKJMU | **Story points:** 8 | **Estimated effort:** 8 hours

## Objective
Create seven original instrumental boss themes for Whimsy & Woe and integrate them into the existing music manager. Each boss should have a distinct musical identity that complements its environment and combat mechanics. Composition is trial-based: audition, revise and select the strongest result rather than prescribing exact tempo, instrumentation or length in advance.

## Existing implementation (Sprint 4 baseline)
- `dev/audio/musicManager.js` owns one looping HTML Audio instance, track registry, screen mapping, requested/current track, user-interaction unlock and fade timers. Its URL base resolves to `dev/assets/music/` relative to the script.
- Existing tracks: `mainMenu` → `main-menu.mp3` (The Enchanted Woodland), `deckBuilder` → `deck-builder.mp3` (A Moment of Respite), `adventure` → `adventure.mp3` (Beyond the Trees).
- Existing API: `play(track)`, `update(screen)`, `setVolume(value)`, `setMuted(value)`, `getVolume()`, `isMuted()`, `getCurrentTrack()`. Volume is normalized 0–1, default .35; preferences stored under `ww_music_settings_v1`.
- Existing fade-out is 500 ms and fade-in 700 ms. Preserve smooth transitions; exact timing may be tuned if necessary.
- `dev/sketch.js` calls `MusicManager.update(gameState)`; `dev/combat/sketch.js` currently calls `MusicManager.update("combat")` before resolving the boss selection. All combat currently uses adventure music.
- `dev/combat/boss_testing/bossCatalog.js` provides the seven exact boss IDs. The combat code also creates boss-derived path minions with `isPathMinion = true`; a boss-derived minion must not trigger its boss theme.
- Current manager rejects unknown track keys silently and resets unlock state on playback rejection; implement bounded fallback for unavailable assets, while retaining browser gesture handling for autoplay restrictions.

## Seven deliverables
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

## Composition and asset requirements
- Produce one distinct original MP3 per boss. Do not reuse the adventure track as the final boss deliverable or incorporate unlicensed recordings.
- Audition each track in its actual battle context. Revise harsh clipping, distracting repetition, abrupt loop boundaries or excessive loudness relative to existing music.
- Tracks must loop without a conspicuous silence or jarring ending. Choose duration, tempo and instrumentation through experimentation; no fixed minimum length is imposed.
- Keep music subordinate to gameplay and sound effects. Use reasonably consistent perceived loudness across the ten tracks; avoid clipping. Test at default 35% and at higher/lower settings.
- Place final MP3s in `dev/assets/music/`, with case-sensitive filenames matching the registry. Keep any generation/source information needed for reproducibility or licensing in documentation.
- No separate minion soundtrack, dynamic low-Sanity music, adaptive layers or orchestral variations are required this sprint.

## Playback routing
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

## Integration requirements
1. Extend the existing registry with seven tracks and one explicit boss-ID-to-track mapping. Keep the three existing tracks and public settings API compatible.
2. Select music after encounter identity is validated, not merely because the screen is `combat` or a minion inherits boss mechanics. Use actual encounter type and boss ID. Unknown IDs or unavailable boss assets should use adventure music where a valid combat encounter exists; do not suppress existing gameplay validation errors.
3. Ensure repeated draw/update calls for the same context do not restart audio or reset playback position. A boss-specific request must not be overwritten by generic combat updates every frame.
4. Keep one active music stream. Preserve fade-out/fade-in and ensure the latest valid context wins when navigation changes during an outstanding transition. Ignore stale callbacks and clear superseded timers.
5. Coordinate with #45: volume and mute changes apply immediately, including during fades. Opening and closing settings must not change track or playback position. Persist preferences across navigation and reload; never restore audible volume while muted.
6. Preserve click/keyboard unlock behavior. A blocked playback request must not break gameplay; allow retry after a valid user gesture. Distinguish browser permission rejection from missing or unsupported media. Handle media error events as well as rejected play promises. Fall back once to adventure for a failed boss asset; if fallback also fails, remain silent and log a useful warning rather than retrying endlessly.
7. Coordinate with #42 and #43 for path, result, restart and abandonment routing. Do not alter encounter logic, profile progress or card mechanics to implement audio.
8. Verify relative asset URLs in local development and GitHub Pages deployment, including the repository subpath. Do not hardcode localhost or an absolute root URL.

## Acceptance criteria and test scenarios
- [ ] All seven distinct original MP3 files are committed and each maps to the correct existing boss ID.
- [ ] Each boss plays its own theme in a real adventure encounter; test all seven individually.
- [ ] Each of the seven boss-derived minions plays adventure music, regardless of corruption strength.
- [ ] Existing menu, deck builder and path music still works without regression.
- [ ] Each boss track loops audibly without clipping or a conspicuous boundary; audition at least one complete loop per track.
- [ ] Repeated render updates and opening/closing settings do not restart the current track.
- [ ] Navigation from path to boss, boss to result, result to menu, and restart/abandonment produces the correct track without overlapping music.
- [ ] Rapid navigation during a fade leaves only the latest requested track playing; no stale timer restores a previous track.
- [ ] Volume changes, mute/unmute, zero volume and reload respect #45 settings, including changes during fades.
- [ ] Simulated missing/invalid boss MP3 falls back to adventure without crashing; missing fallback remains silent without infinite retry. Blocked autoplay recovers on permitted interaction.
- [ ] Local and deployed builds load all ten tracks; verify browser console/network and record the tested commit.

Use deterministic automated tests for track routing, same-track requests, transition state, preference handling and failure paths where practical. Manual listening is required for subjective musical quality. Record test results and coordinate coverage reporting with Jacob's QA issue; passing manual listening checks alone is not evidence of non-GUI code coverage.

## Time allocation
| Task | Hours |
|---|---:|
| Compose, audition and refine seven boss tracks | 6 |
| Register assets, integrate routing and test transitions | 2 |
| Total | 8 |

## Definition of done
Seven final tracks and their integration are committed and pushed; all acceptance criteria are verified or explicitly reported as incomplete. Document the track mapping and any remaining audio limitations. Confirm the exact deployed commit for sprint review. The eight-hour estimate is a time budget, not a guarantee of composition quality; prioritize functional distinct themes before optional musical polish.

Technical reference: https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play and https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement (playback rejection and media error handling).
