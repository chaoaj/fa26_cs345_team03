# Implement Settings, Audio Controls, Brightness, and In-Adventure Controls

**Sprint:** 5 (December 7–11, 2026)  
**Owner:** Mike (MikeKJMU)  
**Story points:** 8  
**Estimated effort:** 8 hours

## Objective

Deliver a functional Settings screen from the main menu and an in-adventure settings overlay accessible from the path and combat screens. Players can independently adjust music, sound effects and brightness without restarting the game. Active adventures additionally expose confirmed Restart Path and End Adventure actions. Settings must never alter permanent profile progression or accidentally advance combat.

## Existing implementation and integration

The Sprint 5 baseline archive contains `dev/audio/musicManager.js`, which already manages a single looping Audio object, track requests, browser interaction unlocking, fade-out/fade-in transitions and persisted music preferences. Its public API is `play(track)`, `update(screen)`, `setVolume(value)`, `setMuted(value)`, `getVolume()`, `isMuted()` and `getCurrentTrack()`. Volume is normalized to 0–1 and defaults to 0.35. The existing storage key is `ww_music_settings_v1`; retain compatibility. Existing screen mappings include startup, profileSelection, loading, mainMenu, classSelection, deckBuilder, pathMap, pathEncounter, pathVictory and combat. Do not restart music merely because Settings opens.

`dev/mainMenu.js` contains the Settings menu entry. `dev/sketch.js` loads `assets/sounds/button.click.wav` and `assets/sounds/damage.wav` and provides `playButtonSound()`, `playDamageSound()` and `playCardFlipSound()`; card flip loading is currently commented out. Route actual sound playback through the new sound preference mechanism. Do not require a new card flip asset for this issue. Audit the separate combat entry point and any direct sound calls so preferences apply there too.

Coordinate with #39 (combat lifecycle), #40 (combat interface), #42 (pathing), #43 (adventure results), #44 (profile progression) and the boss soundtrack issue. Proposed module names are `dev/settings.js` and `dev/audio/soundManager.js`; exact names and layout are implementation choices, not existing APIs.

## Settings values

| Control | Range | Default | Persistence |
| --- | --- | --- | --- |
| Music volume | 0–100% | 35% | Global browser |
| Music mute | On/off | Off | Global browser |
| Sound effects volume | 0–100% | 50% | Global browser |
| Sound effects mute | On/off | Off | Global browser |
| Brightness | 50–150% | 100% | Global browser |

All preferences are independent of selected profile and apply across screens and adventures. Use numeric labels beside sliders. Clamp valid finite values to range and fall back to defaults for malformed or missing values. Storage failures must not prevent play; retain preferences in memory for the session when persistence fails. Never clear unrelated localStorage keys. Restore Defaults restores only these five preferences, not achievements, decks, territories, profiles or active adventure state.

## Music controls

Use existing MusicManager setters/getters rather than constructing a second background audio player. Convert displayed percentages to normalized values. Slider changes take effect immediately, including during a track transition. Muting silences music without losing the stored slider position; changing the slider while muted changes the stored preference but not audible output. Unmuting uses the latest value. Zero volume is not required to change the mute toggle. Preserve looping, current track identity and playback position when opening or closing Settings.

The existing fade implementation captures its target when a fade begins and the setters skip immediate volume changes while transitioning. Address this explicitly: muting during a fade must silence immediately and no pending fade callback may restore audible volume while muted. Changes during fade-in must converge on the latest target without creating overlapping tracks or losing pending track requests. Test rapid slider changes, mute/unmute, and navigation during fades. Respect browser autoplay restrictions; do not bypass user interaction requirements.

## Sound effects

Provide a shared sound preference mechanism with normalized volume and mute, independent of MusicManager. Suggested storage key `ww_sound_settings_v1`. Apply preferences to loaded button and damage sounds and any other currently enabled effects, including combat. Apply changes to active effects where supported and always to future effects. A muted sound must not be played audibly. Missing/unloaded sound assets should be safely skipped. Do not introduce new required audio assets or change gameplay timing. Ensure that a button click used to mute sound does not produce a subsequent audible click while muted.

## Brightness

100% preserves the existing visual appearance. 50% darkens and 150% brightens the game view. Update immediately and persist. Apply consistently across startup, profiles, menus, class selection, deck builder, achievements, path, encounters, combat, result screens and all seven boss environments. Use a centralized rendering mechanism or equivalent shared implementation rather than individually altering artwork. Do not permanently modify asset pixels, change combat state, intercept input, or apply brightness twice when switching screens. Ensure controls, text, card costs and status icons remain legible at both extremes. Exact filtering implementation is left open; preserve readable settings controls even at extreme brightness.

## Main menu and overlay

Activate the existing Settings entry. Main menu settings expose audio, brightness, Restore Defaults and Back. Escape or Back returns to the originating screen without resetting it. Do not expose adventure termination actions when no adventure is active.

During pathing and combat provide an accessible settings entry and overlay with the same controls plus Restart Path and End Adventure. Maintain the existing 1000×650 canvas design and theme. Opening the overlay must not consume cards, trigger path nodes, change energy, discard a hand, reroll an event, or advance a turn. Block underlying pointer and keyboard interactions while modal controls are active. Preserve hover/selection state where practical. Closing restores the originating screen and current encounter without reconstructing it.

Coordinate with #39 on safe pause boundaries for enemy actions and animations. Pending callbacks must not resolve into a terminated run. Do not interrupt a partially committed atomic combat effect; settle it once or defer opening until a safe boundary. While the overlay is open, prevent new combat actions and pause/defer automatic progression at safe boundaries. Closing must not replay a completed effect or duplicate an enemy turn. Exact scheduling mechanism is an implementation choice shared with the combat owner.

## Restart Path

Available only during an active adventure. Selecting it opens a confirmation explaining that current path progress, temporary effects and combat state will be lost but permanent rewards remain. Cancel returns to the overlay with unchanged adventure state. Confirm invokes the shared lifecycle from #43, not an independent reset routine.

Restart abandons the old run without awarding completion and initializes a fresh adventure with the same selected profile, class, territory and equipped deck. Begin at 100/100 base Sanity, zero armor and energy, no temporary buffs/curses or combat effects. Initialize fresh path/event state, fresh encounter decks and new minion corruption rolls at the appropriate encounter initialization. Do not carry old event results or retry checkpoints. Preserve saved/equipped decks, settings, achievements, achievement counters, unlocked cards and territories. Validate deck and territory before launch; if initialization fails, show a safe error and return to the menu rather than leaving a half-active run. Prevent duplicate confirmation and stale callbacks.

## End Adventure

Available only during an active adventure. Show confirmation with the same loss/retention explanation. Cancel preserves the run. Confirm abandons the run, clears temporary state and returns to main menu. Do not award boss victory, completed run or story completion. Previously earned permanent rewards remain. Switch music using the existing manager and normal screen transition. Reuse the shared termination logic from #43; ensure any active encounter and pending actions are invalidated. No checkpoint resume after abandonment.

## Integration boundaries

Settings owns presentation, preferences, modal input and calls into the shared lifecycle. Combat owns phase progression and safe callback cancellation. Pathing owns new run generation. Adventure completion owns terminal outcome and cleanup. Achievements owns permanent reward tracking. Soundtrack work owns the new boss track mapping. Avoid duplicating these systems. Agree on shared interfaces before wiring buttons. Do not alter boss stats, card mechanics, achievement thresholds or path probabilities in this issue.

## Acceptance tests

- [ ] Main menu Settings entry opens a working screen; Back and Escape return correctly.
- [ ] First launch uses 35% music, 50% effects, 100% brightness and both mutes off.
- [ ] Music slider supports 0, intermediate values and 100; displayed and stored values agree.
- [ ] Music mute preserves slider position; slider changes while muted remain silent; unmute restores latest value.
- [ ] Music mute during fade-in and fade-out immediately silences and stays silent.
- [ ] Rapid music changes and track transitions never create overlapping music or restart a track unnecessarily.
- [ ] Effects slider and mute affect button/damage sounds independently of music.
- [ ] Missing or unloaded sounds do not crash or prevent interaction.
- [ ] Brightness supports 50, 100 and 150 percent and applies immediately without double filtering.
- [ ] All major screens and seven boss backgrounds respect brightness; controls remain readable.
- [ ] Reload restores all settings, including mute and volume independently.
- [ ] Switching profiles does not change global settings or another profile's progression.
- [ ] Malformed/missing preference data falls back safely; unavailable storage does not crash.
- [ ] Restore Defaults restores only settings and updates current audio/display immediately.
- [ ] Settings overlay opens and closes from both path and combat without losing run state.
- [ ] Underlying card, end-turn and path-node inputs are blocked while overlay is open.
- [ ] Opening during an enemy action/animation does not duplicate, skip or corrupt resolution.
- [ ] Restart Path and End Adventure are hidden outside active adventures.
- [ ] Cancel either confirmation leaves the run unchanged.
- [ ] Confirm Restart Path creates a fresh run with same class, territory and equipped deck and clears temporary effects.
- [ ] Confirm End Adventure returns to main menu, clears run state and cannot resume the abandoned run.
- [ ] Both termination actions retain earned achievements, counters, cards, territories, decks and settings; neither awards completion.
- [ ] Repeated confirmation and stale callbacks cannot create duplicate runs or modify a terminated run.
- [ ] Music transitions correctly after restart/abandonment and settings do not change the selected boss track during ordinary overlay use.

## Work breakdown

| Task | Hours |
| --- | ---: |
| Settings interface and navigation | 2 |
| Music and sound effects controls | 2 |
| Brightness | 1 |
| In-game overlay | 1 |
| Restart/abandon integration | 1 |
| Tests and persistence | 1 |
| **Total** | **8** |

## Definition of done

All acceptance tests pass or blockers are documented before sprint review. Add automated tests for non-GUI preference normalization, persistence, mute semantics and lifecycle integration; contribute to the sprint-wide 90% non-GUI coverage target. Manually verify controls in browser, including the deployed version. Fix introduced style errors, document shared APIs, commit and push the implementation and tests. Coordinate integration with combat/pathing owners and Jacob's gameplay testing. Record the exact tested commit. No additional settings categories or unrelated gameplay changes are required.
