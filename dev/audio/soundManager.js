/**
 * WHIMSY & WOE
 * Global Sound Effects Manager
 * Sprint 5 - Issue #45
 */

const SoundManager = (() => {
  const STORAGE_KEY = "ww_sound_settings_v1";

  let volume = 0.5;
  let muted = false;

  const sounds = new Set();

  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    if (saved) {
      if (Number.isFinite(saved.volume)) {
        volume = Math.max(0, Math.min(1, saved.volume));
      }

      muted = saved.muted === true;
    }
  } catch (error) {
    console.warn("Sound settings unavailable.");
  }

  function saveSettings() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ volume, muted })
      );
    } catch (error) {
      console.warn("Could not save sound settings.");
    }
  }

  function effectiveVolume() {
    return muted ? 0 : volume;
  }

  function applyVolume(sound) {
    if (!sound) return;

    try {
      if (typeof sound.setVolume === "function") {
        sound.setVolume(effectiveVolume());
      } else if ("volume" in sound) {
        sound.volume = effectiveVolume();
      }
    } catch (error) {
      console.warn("Could not update sound volume.", error);
    }
  }

  function updateSounds() {
    sounds.forEach(applyVolume);
  }

  function register(sound) {
    if (!sound) return;

    sounds.add(sound);
    applyVolume(sound);
  }

  function play(sound) {
    if (!sound) return;

    register(sound);

    if (muted || volume === 0) return;

    try {
      if (
        typeof sound.isLoaded === "function" &&
        !sound.isLoaded()
      ) {
        return;
      }

      const result = sound.play();

      if (result && typeof result.catch === "function") {
        result.catch(() => {});
      }
    } catch (error) {
      console.warn("Sound playback unavailable.", error);
    }
  }

  function setVolume(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) return;

    volume = Math.max(0, Math.min(1, number));

    updateSounds();
    saveSettings();
  }

  function setMuted(value) {
    muted = Boolean(value);

    updateSounds();
    saveSettings();
  }

  function restoreDefaults() {
    volume = 0.5;
    muted = false;

    updateSounds();
    saveSettings();
  }

  return {
    register,
    play,
    setVolume,
    setMuted,
    restoreDefaults,
    getVolume: () => volume,
    isMuted: () => muted
  };
})();
