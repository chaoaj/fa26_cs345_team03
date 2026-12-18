/**
 * Keyboard accessibility for combat.
 * All actions use existing gameplay functions.
 */

const combatKeyboardCardIds = new WeakMap();
let combatKeyboardNextId = 0;

function combatKeyboardCardId(card) {
  if (!combatKeyboardCardIds.has(card)) {
    combatKeyboardCardIds.set(
      card, ++combatKeyboardNextId
    );
  }

  return combatKeyboardCardIds.get(card);
}

function updateCombatKeyboardControls() {
  if (SIMULATION_MODE || pathHandoffRejected) return;
  if (SettingsScreen.isOpen()) return;

  const items = [];

  function add(id, label, box, activate) {
    items.push({
      id, label,
      x: box.x,
      y: box.y,
      w: box.w,
      h: box.h,
      activate
    });
  }

  function cardBox(card) {
    const size = card.getDrawSize();

    return {
      x: card.x - size.w / 2,
      y: card.y - size.h / 2,
      w: size.w,
      h: size.h
    };
  }

  function cardName(card) {
    return card.data.name ||
           card.data.label ||
           card.data.id;
  }

  function actionAllowed() {
    return !SettingsScreen.isOpen() &&
           !CombatSettings.isPauseRequested() &&
           !draggedCard &&
           !aimingCard &&
           !pathHandoffRejected;
  }

  if (CombatSettings.isPauseRequested()) {
    KeyboardNavigation.clear();
    return;
  }

  if (!player || !enemy) return;

  if (gameOverMessage) {
    if (
      (pathCombatNodeId || pathBossNodeId) &&
      (enemy.sanity <= 0 || player.sanity <= 0)
    ) {
      add(
        "combat-return",
        "Return to Path",
        { x: 200, y: 45, w: 180, h: 40 },
        () => {
          if (actionAllowed() && gameOverMessage) {
            returnToPathAfterCombat();
          }
        }
      );
    } else if (!tutorialMode && !isAdventureCombat()) {
      add(
        "combat-restart",
        "Restart Battle",
        restartButton,
        () => {
          if (actionAllowed() && gameOverMessage) {
            startBattle();
          }
        }
      );
    }
  } else if (!busy && !draggedCard && !aimingCard) {
    if (combatPhase === "playerAction") {
      hand.forEach((card, index) => {
        const playable = canPlayCard(card);

        add(
          "hand-" + combatKeyboardCardId(card),
          `${index + 1}. ${cardName(card)}, ` +
          (card.type === "energy"
            ? "Energy card"
            : `Combat card, ${getCardCost(card)} Energy`) +
          (playable ? "" : ", unavailable"),
          cardBox(card),
          () => {
            if (
              actionAllowed() &&
              hand.includes(card) &&
              canPlayCard(card)
            ) {
              playCard(card);
            }
          }
        );
      });

      board.forEach(card => {
        add(
          "arena-" + combatKeyboardCardId(card),
          `Activate ${cardName(card)}, ` +
          `${getCardCost(card)} Energy` +
          (canAim(card) ? "" : ", insufficient Energy"),
          cardBox(card),
          () => {
            if (actionAllowed() && canAim(card)) {
              performAttack(card);
            }
          }
        );
      });

      if (canUseButtons()) {
        buttons.forEach(button => {
          add(
            "combat-end-turn",
            "End Turn",
            button,
            () => {
              if (actionAllowed() && canUseButtons()) {
                openDiscardPhase();
              }
            }
          );
        });
      }
    }

    if (combatPhase === "playerDiscard") {
      hand.forEach((card, index) => {
        add(
          "hand-" + combatKeyboardCardId(card),
          `${index + 1}. ${cardName(card)}, ` +
          (discardSelection.has(card)
            ? "Selected for discard"
            : "Keep card"),
          cardBox(card),
          () => {
            if (
              actionAllowed() &&
              combatPhase === "playerDiscard" &&
              !busy &&
              hand.includes(card)
            ) {
              toggleDiscardSelection(card);
              SoundEffects.card();
            }
          }
        );
      });

      discardButtons.forEach(button => {
        if (!isDiscardButtonEnabled(button)) return;

        add(
          "combat-" + button.action,
          button.label,
          button,
          () => {
            if (
              !actionAllowed() ||
              !isDiscardButtonEnabled(button)
            ) return;

            SoundEffects.button();

            if (button.action === "confirmDiscard") {
              confirmDiscardPhase();
            } else if (button.action === "skipDiscard") {
              skipDiscardPhase();
            } else {
              cancelDiscardPhase();
            }
          }
        );
      });
    }
  }

  if (tutorialMode) {
    if (currentTutorialStep().waitFor === "next") {
      add(
        "tutorial-next",
        tutorialStep === TUTORIAL_STEPS.length - 1
          ? "Continue Tutorial"
          : "Next Tutorial Step",
        tutNextButton,
        () => {
          if (
            actionAllowed() &&
            tutorialMode &&
            currentTutorialStep().waitFor === "next"
          ) {
            advanceTutorial();
            SoundEffects.button();
          }
        }
      );
    }

    add(
      "tutorial-skip",
      "Skip Tutorial",
      tutSkipButton,
      () => {
        if (actionAllowed() && tutorialMode) {
          finishTutorial();
          SoundEffects.button();
        }
      }
    );
  }

  add(
    "combat-settings",
    "Settings",
    { x: 955, y: 5, w: 40, h: 30 },
    () => {
      if (!SettingsScreen.isOpen()) {
        CombatSettings.requestKeyboardOpen();
      }
    }
  );

  KeyboardNavigation.update("combat", items);
}
