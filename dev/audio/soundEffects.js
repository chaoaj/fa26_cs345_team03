/**
 * WHIMSY & WOE
 * Shared Game Sound Effects
 * Sprint 5 - Issue #45
 */

const SoundEffects = (() => {
  const base = new URL(
    "../assets/sounds/",
    document.currentScript.src
  );

  const sounds = {
    button: new Audio(new URL("button.click.wav", base)),
    card: new Audio(new URL("card_flipping.wav", base)),
    damage: new Audio(new URL("damage.wav", base))
  };

  Object.values(sounds).forEach(sound => {
    sound.preload = "auto";
    SoundManager.register(sound);
  });

  function play(name) {
    const sound = sounds[name];

    if (!sound) return;
    if (SoundManager.isMuted()) return;
    if (SoundManager.getVolume() === 0) return;

    try {
      sound.currentTime = 0;
      SoundManager.play(sound);
    } catch (error) {
      console.warn("Sound effect unavailable:", name);
    }
  }

  return {
    button: () => play("button"),
    card: () => play("card"),
    damage: () => play("damage")
  };
})();
