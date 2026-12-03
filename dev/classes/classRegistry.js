/**
 * Whimsy & Woe - Class Registry
 *
 * Central access point for all playable classes,
 * combat cards, abilities, and achievements.
 */

// =====================================================
// CLASS REGISTRY
// =====================================================

const CLASS_REGISTRY = {
  bear: BEAR_CLASS,
  owl: OWL_CLASS,
  bunny: BUNNY_CLASS,
  wolf: WOLF_CLASS
};

const CLASS_ABILITY_REGISTRY = {
  bear: BearAbilities,
  owl: OwlAbilities,
  bunny: BunnyAbilities,
  wolf: WolfAbilities
};

// =====================================================
// CLASS LOOKUP
// =====================================================

function getClass(classId) {
  return CLASS_REGISTRY[classId] ?? null;
}

function getAllClasses() {
  return Object.values(CLASS_REGISTRY);
}

function getClassAbilities(classId) {
  return getClass(classId)?.abilities ?? [];
}

// =====================================================
// COMBAT CARD LOOKUP
// =====================================================

function getAllCombatCards() {
  return getAllClasses().flatMap(characterClass =>
    characterClass.abilities
  );
}

function getCombatCard(cardId) {
  return getAllCombatCards().find(
    card => card.id === cardId
  ) ?? null;
}

function getCombatCardClass(cardId) {
  for (const characterClass of getAllClasses()) {
    const found = characterClass.abilities.some(
      card => card.id === cardId
    );

    if (found) {
      return characterClass.id;
    }
  }

  return null;
}

// =====================================================
// ACHIEVEMENT UNLOCKS
// =====================================================

function isCombatCardUnlocked(
  cardId,
  achievements = []
) {
  const card = getCombatCard(cardId);

  if (!card) return false;

  return (
    card.unlockedByDefault === true ||
    (
      card.achievementId != null &&
      achievements.includes(card.achievementId)
    )
  );
}

function getUnlockedCombatCards(
  classId,
  achievements = []
) {
  return getClassAbilities(classId).filter(
    card => isCombatCardUnlocked(
      card.id,
      achievements
    )
  );
}

function getLockedCombatCards(
  classId,
  achievements = []
) {
  return getClassAbilities(classId).filter(
    card => !isCombatCardUnlocked(
      card.id,
      achievements
    )
  );
}

function getCombatCardAchievement(cardId) {
  const classId = getCombatCardClass(cardId);
  const characterClass = getClass(classId);

  return characterClass?.achievements?.[cardId] ?? null;
}

// =====================================================
// CARD COPY LIMITS
// =====================================================

function getCombatCardCopyLimit(cardId) {
  const card = getCombatCard(cardId);
  const classId = getCombatCardClass(cardId);
  const characterClass = getClass(classId);

  if (!card || !characterClass) return 0;

  return characterClass.deckRules
    .copiesByRarity[card.rarity] ?? 0;
}

// =====================================================
// CHARACTER CREATION
// =====================================================

function createCharacter(
  classId,
  achievements = []
) {
  let player;

  switch (classId) {
    case "bear":
      player = createBearCharacter(achievements);
      break;

    case "owl":
      player = createOwlCharacter(achievements);
      break;

    case "bunny":
      player = createBunnyCharacter(achievements);
      break;

    case "wolf":
      player = createWolfCharacter(achievements);
      break;

    default:
      return null;
  }

  // Shared combat resources.
  player.energy = 0;
  player.poison = 0;
  player.poisonAddedThisRound = false;

  return player;
}

// =====================================================
// ABILITY FUNCTION LOOKUP
// =====================================================

function getCombatAbilityFunction(classId, cardId) {
  const abilities = CLASS_ABILITY_REGISTRY[classId];

  if (!abilities) return null;

  return abilities[cardId] ?? null;
}