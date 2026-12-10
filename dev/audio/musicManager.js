/**
 * WHIMSY & WOE
 * Background Music Manager
 *
 * Handles soundtrack selection, looping,
 * volume, mute and fade transitions.
 */

const MusicManager = (() => {
  const baseURL = new URL(
    "../assets/music/",
    document.currentScript.src
  );

  const STORAGE_KEY = "ww_music_settings_v1";

  const tracks = {
    mainMenu: "main-menu.mp3",
    deckBuilder: "deck-builder.mp3",
    adventure: "adventure.mp3",
    corruptedOwl: "boss-owl.mp3",
    corruptedSpikyBeast: "boss-spiky-beast.mp3",
    corruptedDeer: "boss-deer.mp3",
    corruptedBird: "boss-bird.mp3",
    corruptedRabbit: "boss-rabbit.mp3",
    corruptedBear: "boss-bear.mp3",
    corruptedWolf: "boss-wolf.mp3"
  };

  const screenTracks = {
    startup: "mainMenu",
    profileSelection: "mainMenu",
    loading: "mainMenu",
    mainMenu: "mainMenu",
    classSelection: "mainMenu",
    deckBuilder: "deckBuilder",
    pathMap: "adventure",
    pathEncounter: "adventure",
    pathVictory: "adventure",
    combat: "adventure"
  };

  const audio = new Audio();

  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0;

  let volume = 0.35;
  let muted = false;
  let unlocked = false;

  let currentTrack = null;
  let requestedTrack = null;
  let transitioning = false;
  let fadeTimer = null;
  let fadeLevel = 0;

  // Restore saved preferences.
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    if (saved) {
      if (Number.isFinite(saved.volume)) {
        volume = Math.max(
          0, Math.min(1, saved.volume)
        );
      }

      muted = saved.muted === true;
    }
  } catch (error) {
    console.warn("Music settings unavailable.");
  }

  function saveSettings() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ volume, muted })
      );
    } catch (error) {
      console.warn("Could not save music settings.");
    }
  }

  function targetVolume() {
    return muted ? 0 : volume;
  }

  function applyVolume() {
    audio.volume = targetVolume() * fadeLevel;
  }

  function fadeTo(target, duration, callback) {
    clearInterval(fadeTimer);

    const initial = fadeLevel;
    const started = performance.now();

    fadeTimer = setInterval(() => {
      const progress = Math.min(
        (performance.now() - started) / duration,
        1
      );

      fadeLevel = Math.max(0, Math.min(
        1,
        initial + (target - initial) * progress
      ));

      applyVolume();

      if (progress >= 1) {
        clearInterval(fadeTimer);
        fadeTimer = null;

        if (callback) callback();
      }
    }, 25);
  }

  function updateTrack() {
    if (!unlocked || transitioning) return;
    if (!requestedTrack) return;
    if (currentTrack === requestedTrack) return;

    transitioning = true;

    function startNextTrack() {
      audio.pause();

      currentTrack = requestedTrack;

      audio.src = new URL(
        tracks[currentTrack],
        baseURL
      ).href;

      fadeLevel = 0;
      applyVolume();

      audio.play().then(() => {
        fadeTo(1, 700, () => {
          transitioning = false;
          applyVolume();
          updateTrack();
        });
      }).catch(error => {
        console.warn("Music playback unavailable:", error);
        currentTrack = null;
        transitioning = false;
        unlocked = false;
      });
    }

    if (currentTrack && !audio.paused) {
      fadeTo(0, 500, startNextTrack);
    } else {
      startNextTrack();
    }
  }

  function play(track) {
    if (!tracks[track]) return;

    requestedTrack = track;
    updateTrack();
  }

  function update(screen, bossId = null) {
    const track =
      screen === "combat" &&
      bossId &&
      Object.prototype.hasOwnProperty.call(tracks, bossId)
        ? bossId
        : screenTracks[screen];

    if (track && track !== requestedTrack) {
      play(track);
    }
  }

  // Browser audio requires player interaction.
  function unlock() {
    if (unlocked) return;

    unlocked = true;
    updateTrack();
  }

  document.addEventListener(
    "click", unlock, true
  );

  document.addEventListener(
    "keydown", unlock, true
  );

  function setVolume(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) return;

    volume = Math.max(0, Math.min(1, number));

    applyVolume();

    saveSettings();
  }

  function setMuted(value) {
    muted = Boolean(value);

    applyVolume();

    saveSettings();
  }

  return {
    play,
    update,
    setVolume,
    setMuted,
    getVolume: () => volume,
    isMuted: () => muted,
    getCurrentTrack: () => currentTrack
  };
})();
