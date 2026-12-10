/**
 * WHIMSY & WOE
 * Global Settings
 * Sprint 5 - Issue #45
 */

const SettingsManager = (() => {
  const STORAGE_KEY = "ww_display_settings_v1";

  let brightness = 100;

  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    if (saved && Number.isFinite(saved.brightness)) {
      brightness = Math.max(
        50, Math.min(150, saved.brightness)
      );
    }
  } catch (error) {
    console.warn("Display settings unavailable.");
  }

  function saveSettings() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ brightness })
      );
    } catch (error) {
      console.warn("Could not save display settings.");
    }
  }

  function applyBrightness() {
    document.querySelectorAll("canvas").forEach(canvas => {
      canvas.style.filter = `brightness(${brightness}%)`;
    });
  }

  function setBrightness(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) return;

    brightness = Math.max(50, Math.min(150, number));

    applyBrightness();
    saveSettings();
  }

  function restoreDefaults() {
    MusicManager.setVolume(0.35);
    MusicManager.setMuted(false);

    SoundManager.restoreDefaults();

    setBrightness(100);
  }

  return {
    applyBrightness,
    setBrightness,
    restoreDefaults,
    getBrightness: () => brightness
  };
})();
