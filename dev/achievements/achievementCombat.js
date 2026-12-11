/**
 * Whimsy & Woe
 * Achievement combat adapter.
 */

const AchievementCombat = (() => {
  let session = null;
  let cardsThisTurn = 0;
  let packmatesThisTurn = 0;
  let pendingUpdates = null;
  let immediateBleed = 0;
  let turnSnapshot = null;

  function stop() {
    AchievementEvents.disconnect();
    session = null;
    pendingUpdates = null;
    cardsThisTurn = 0;
    packmatesThisTurn = 0;
  }

  function start(options) {
    stop();

    if (!options?.profile ||
        !options.runId ||
        !options.encounterId ||
        !options.validated ||
        options.tutorial ||
        !["bear", "owl", "bunny", "wolf"].includes(options.classId)) {
      return false;
    }

    session = options;

    AchievementEvents.connect(handleEvent);

    return true;
  }

  function isActive() {
    return Boolean(
      session &&
      session.isValid() &&
      session.getPlayer() &&
      session.getEnemy()
    );
  }

  function record(updates) {
    if (!isActive()) return false;

    if (pendingUpdates !== null) {
      pendingUpdates.push(...updates);
      return true;
    }

    const result = AchievementManager.record(
      session.profile,
      session.classId,
      updates
    );

    if (!result.ok) {
      session.onSaveFailure?.();
    }

    return result.ok;
  }

  function beginAction() {
    if (!isActive() || pendingUpdates !== null) {
      return false;
    }

    pendingUpdates = [];
    immediateBleed = 0;
    turnSnapshot = {
      cards: cardsThisTurn,
      packmates: packmatesThisTurn
    };
    return true;
  }

  function cancelAction() {
    if (turnSnapshot) {
      cardsThisTurn = turnSnapshot.cards;
      packmatesThisTurn = turnSnapshot.packmates;
    }

    pendingUpdates = null;
    immediateBleed = 0;
    turnSnapshot = null;
  }

  function completeAction() {
    if (pendingUpdates === null) return false;

    const updates = pendingUpdates;
    const snapshot = turnSnapshot;

    pendingUpdates = null;
    immediateBleed = 0;
    turnSnapshot = null;

    const saved = record(updates);

    if (!saved && snapshot) {
      cardsThisTurn = snapshot.cards;
      packmatesThisTurn = snapshot.packmates;
    }

    return saved;
  }

  function handleEvent(event) {
    if (!isActive()) return;

    const player = session.getPlayer();
    const enemy = session.getEnemy();
    const classId = session.classId;

    switch (event.type) {
      case "armorGenerated":
        if (classId === "bear" && event.actor === player) {
          record([
            { metric: "armorGenerated", value: event.amount },
            { metric: "peakArmor", value: event.total }
          ]);
        }
        break;

      case "bleedDamage":
        if (classId === "bear" &&
            event.actor === player &&
            event.target === enemy &&
            event.immediate &&
            pendingUpdates !== null) {
          immediateBleed += Math.max(0, event.amount);
        }

        // Periodic Bleed is already resolved.
        if (classId === "bear" &&
            event.target === enemy &&
            !event.immediate) {
          record([
            { metric: "bleedDamage", value: event.amount }
          ]);
        }
        break;

      case "insightGenerated":
        if (classId === "owl" && event.actor === player) {
          record([
            { metric: "insightGenerated", value: event.amount },
            { metric: "peakInsight", value: event.total }
          ]);
        }
        break;

      case "insightConsumed":
        if (classId === "owl" &&
            event.actor === player &&
            event.amount === 100) {
          record([
            { metric: "exactInsightConsumptions", value: 1 }
          ]);
        }
        break;

      case "poisonApplied":
        if (classId === "bunny" &&
            event.target === enemy &&
            pendingUpdates !== null) {
          record([
            { metric: "poisonApplied", value: event.amount },
            { metric: "peakPoison", value: event.total }
          ]);
        }
        break;

      case "packmateChanceChanged":
        if (classId === "wolf" && event.actor === player) {
          record([
            { metric: "peakPackmateChance", value: event.total }
          ]);
        }
        break;

      case "packmatesResolved":
        if (classId === "wolf" &&
            event.actor === player &&
            pendingUpdates !== null) {

          packmatesThisTurn += event.copies;

          record([
            { metric: "packmatesResolved", value: event.copies },
            { metric: "packmateHealing", value: event.healing },
            {
              metric: "peakPackmatesPerTurn",
              value: packmatesThisTurn
            },
            {
              metric: "peakCopiesPerAbility",
              value: event.abilityType === "combat"
                ? event.copies : 0
            }
          ]);
        }
        break;
    }
  }

  function cardResolved(details) {
    if (!isActive() || pendingUpdates === null) return;

    cardsThisTurn++;

    const updates = [];

    if (session.classId === "bear" &&
        details.type === "combat" &&
        immediateBleed > 0) {

      const directDamage = Math.max(
        0, details.preMitigationDamage - immediateBleed
      );

      const actualBleed = Math.min(
        immediateBleed,
        Math.max(0, details.actualDamage - directDamage)
      );

      updates.push({
        metric: "bleedDamage",
        value: actualBleed
      });
    }

    if (session.classId === "bunny") {
      updates.push(
        { metric: "cardsPlayed", value: 1 },
        { metric: "peakCardsPerTurn", value: cardsThisTurn }
      );

      if (details.type === "combat" &&
          details.effectiveCost === 0) {
        updates.push({
          metric: "zeroCostCombatCards",
          value: 1
        });
      }
    }

    if (session.classId === "owl") {
      if (details.type === "energy") {
        updates.push({
          metric: "energyGenerated",
          value: details.energyGenerated
        });
      }

      if (details.type === "combat") {
        if (details.printedCost >= 3) {
          updates.push({
            metric: "heavyCombatCards",
            value: 1
          });
        }

        updates.push({
          metric: "peakAttackDamage",
          value: details.actualDamage
        });
      }
    }

    record(updates);
  }

  function resetTurn() {
    cardsThisTurn = 0;
    packmatesThisTurn = 0;
  }

  return Object.freeze({
    start,
    stop,
    isActive,
    beginAction,
    cancelAction,
    completeAction,
    cardResolved,
    resetTurn,
    record
  });
})();
