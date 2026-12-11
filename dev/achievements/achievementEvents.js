/**
 * Whimsy & Woe
 * Achievement gameplay event bridge.
 *
 * Ability functions remain usable independently of combat.
 */

const AchievementEvents = (() => {
  let listener = null;

  function connect(callback) {
    listener = typeof callback === "function"
      ? callback
      : null;
  }

  function disconnect() {
    listener = null;
  }

  function emit(type, details = {}) {
    if (!listener) return;

    listener({
      type,
      ...details
    });
  }

  return Object.freeze({
    connect,
    disconnect,
    emit
  });
})();

function emitAchievementEvent(type, details) {
  AchievementEvents.emit(type, details);
}
