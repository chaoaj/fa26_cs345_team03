/**
 * Whimsy & Woe
 * Sprint 5 - Achievement Progress Manager
 */

const AchievementManager = (() => {
  const CLASS_IDS = ["bear", "owl", "bunny", "wolf"];
  const NOTIFICATION_KEY = "ww_achievement_notifications_v1";

  function loadNotifications() {
    try {
      const stored = JSON.parse(
        sessionStorage.getItem(NOTIFICATION_KEY) || "[]"
      );

      return Array.isArray(stored)
        ? stored.filter(item =>
            item &&
            item.profileId &&
            AchievementCatalog.get(item.achievementId)
          )
        : [];
    } catch {
      return [];
    }
  }

  const notifications = loadNotifications();

  function saveNotifications() {
    try {
      sessionStorage.setItem(
        NOTIFICATION_KEY,
        JSON.stringify(notifications)
      );
    } catch {
      // The achievement itself is already saved in the profile.
    }
  }

  function queueNotification(profile, entry) {
    if (notifications.some(item =>
      item.profileId === profile.id &&
      item.achievementId === entry.id
    )) return;

    notifications.push({
      profileId: profile.id,
      achievementId: entry.id
    });

    saveNotifications();
  }

  function normalize(profile) {
    if (!profile) return null;

    if (!Array.isArray(profile.achievements)) {
      profile.achievements = [];
    }

    if (!profile.achievementProgress ||
        typeof profile.achievementProgress !== "object" ||
        Array.isArray(profile.achievementProgress)) {
      profile.achievementProgress = {};
    }

    for (const classId of CLASS_IDS) {
      const progress = profile.achievementProgress[classId];

      if (!progress ||
          typeof progress !== "object" ||
          Array.isArray(progress)) {
        profile.achievementProgress[classId] = {};
      }
    }

    return profile.achievementProgress;
  }

  function validNumber(value) {
    return Number.isFinite(value) && value >= 0
      ? value
      : 0;
  }

  function getProgress(profile, achievementId) {
    const entry = AchievementCatalog.get(achievementId);

    if (!profile || !entry) return 0;

    if (AchievementCatalog.isCompleted(profile, entry.id)) {
      return entry.target;
    }

    if (entry.mode === "distinct") {
      const defeated = profile.progression?.defeatedBosses;

      return entry.bossIds.filter(id =>
        Array.isArray(defeated) && defeated.includes(id)
      ).length;
    }

    // Derive boss mastery from validated victory records.
    if (entry.metric === "counterpartWins" ||
        entry.metric === "territoryWins") {

      const counterpart = {
        bear: "corruptedBear",
        owl: "corruptedOwl",
        bunny: "corruptedRabbit",
        wolf: "corruptedWolf"
      };

      const victories = profile.progression?.bossVictories;

      if (!Array.isArray(victories)) return 0;

      const matching = victories.filter(v =>
        v && v.runId &&
        v.classId === entry.classId &&
        (entry.metric === "territoryWins" ||
         v.bossId === counterpart[entry.classId])
      );

      return new Set(matching.map(v => v.runId)).size;
    }

    return validNumber(
      profile.achievementProgress?.[entry.classId]?.[entry.metric]
    );
  }

  function evaluate(profile, classId) {
    const earned = [];

    for (const entry of AchievementCatalog.getCategory(classId)) {
      if (AchievementCatalog.isCompleted(profile, entry.id)) {
        continue;
      }

      if (getProgress(profile, entry.id) >= entry.target) {
        profile.achievements.push(entry.id);
        earned.push(entry);
      }
    }

    return earned;
  }

  function transaction(profile, update, categories) {
    if (!profile) {
      return { ok: false, earned: [] };
    }

    normalize(profile);

    const previousProgress = JSON.parse(
      JSON.stringify(profile.achievementProgress)
    );

    const previousAchievements = [...profile.achievements];

    let earned = [];

    try {
      update();

      for (const category of categories) {
        earned.push(...evaluate(profile, category));
      }

      const changed =
        earned.length > 0 ||
        JSON.stringify(previousAchievements) !==
        JSON.stringify(profile.achievements) ||
        JSON.stringify(previousProgress) !==
        JSON.stringify(profile.achievementProgress);

      if (!changed) {
        return { ok: true, earned: [] };
      }

      if (typeof saveProfiles !== "function" || !saveProfiles()) {
        throw new Error("Unable to save achievement progress.");
      }

      for (const entry of earned) {
        queueNotification(profile, entry);
      }

      return { ok: true, earned };

    } catch (error) {
      profile.achievementProgress = previousProgress;
      profile.achievements = previousAchievements;

      console.error("Achievement Manager:", error);

      return { ok: false, earned: [] };
    }
  }

  function record(profile, classId, updates) {
    if (!profile ||
        !CLASS_IDS.includes(classId) ||
        !Array.isArray(updates)) {
      return { ok: false, earned: [] };
    }

    const definitions = AchievementCatalog.getCategory(classId);

    return transaction(profile, () => {
      const progress = profile.achievementProgress[classId];

      for (const update of updates) {
        if (!update ||
            !Number.isFinite(update.value) ||
            update.value <= 0) {
          continue;
        }

        const definition = definitions.find(
          entry => entry.metric === update.metric
        );

        if (!definition ||
            update.metric === "counterpartWins" ||
            update.metric === "territoryWins") {
          continue;
        }

        const previous = validNumber(progress[update.metric]);

        progress[update.metric] = definition.mode === "peak"
          ? Math.max(previous, update.value)
          : previous + update.value;
      }
    }, [classId]);
  }

  function recordEncounterVictory(profile, classId, details) {
    if (!profile ||
        !CLASS_IDS.includes(classId) ||
        !details?.runId ||
        !details.encounterId ||
        !Number.isFinite(details.sanity) ||
        !Number.isFinite(details.maxSanity) ||
        details.sanity <= 0 ||
        details.maxSanity <= 0) {
      return { ok: false, earned: [] };
    }

    const key = details.runId + ":" + details.encounterId;

    return transaction(profile, () => {
      const progress = profile.achievementProgress;

      if (!Array.isArray(progress.completedEncounters)) {
        progress.completedEncounters = [];
      }

      if (progress.completedEncounters.includes(key)) {
        return;
      }

      progress.completedEncounters.push(key);

      const counters = progress[classId];

      function increment(metric) {
        counters[metric] = validNumber(counters[metric]) + 1;
      }

      if (["bear", "owl", "bunny"].includes(classId) &&
          details.sanity < details.maxSanity / 2) {
        increment("lowSanityWins");
      }

      if (classId === "bear") {
        if (details.sanity === details.maxSanity) {
          increment("fullSanityWins");
        }

        if (details.armor > 0) {
          increment("armoredWins");
        }
      }
    }, [classId]);
  }

  function migrateLegacyAchievements(profile) {
    if (!Array.isArray(profile.achievements)) {
      profile.achievements = [];
    }

    for (const entry of AchievementCatalog.getAll()) {
      if (entry.legacyId &&
          profile.achievements.includes(entry.legacyId) &&
          !profile.achievements.includes(entry.id)) {
        profile.achievements.push(entry.id);
      }
    }
  }

  // Evaluates rewards inside the existing boss victory transaction.
  // The caller remains responsible for saving and rollback.
  function evaluateTerritoryVictory(profile) {
    migrateLegacyAchievements(profile);

    const earned = [];

    for (const classId of [...CLASS_IDS, "adventure"]) {
      earned.push(...evaluate(profile, classId));
    }

    return earned;
  }

  function publishRewards(profile, earned) {
    for (const entry of earned) {
      queueNotification(profile, entry);
    }
  }

  function reconcile(profile) {
    return transaction(profile, () => {
      migrateLegacyAchievements(profile);
    }, [
      ...CLASS_IDS,
      "adventure"
    ]);
  }

  function getCompletedCount(profile, classId = null) {
    const entries = classId
      ? AchievementCatalog.getCategory(classId)
      : AchievementCatalog.getAll();

    return entries.filter(entry =>
      AchievementCatalog.isCompleted(profile, entry.id)
    ).length;
  }

  function peekNotification(profileId) {
    const item = notifications.find(
      item => item.profileId === profileId
    );

    return item
      ? AchievementCatalog.get(item.achievementId)
      : null;
  }

  function takeNotification(profileId) {
    const index = notifications.findIndex(
      item => item.profileId === profileId
    );

    if (index === -1) return null;

    const item = notifications.splice(index, 1)[0];

    saveNotifications();

    return AchievementCatalog.get(item.achievementId);
  }

  function clearNotifications() {
    notifications.length = 0;
    saveNotifications();
  }

  return Object.freeze({
    normalize,
    record,
    recordEncounterVictory,
    evaluateTerritoryVictory,
    publishRewards,
    reconcile,
    getProgress,
    getCompletedCount,
    peekNotification,
    takeNotification,
    clearNotifications
  });
})();
