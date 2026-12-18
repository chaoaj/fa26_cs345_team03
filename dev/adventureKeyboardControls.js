/**
 * Keyboard navigation for adventure screens.
 * Uses existing adventure actions and layout bounds.
 */

function updateAdventureKeyboardControls() {
  const items = [];

  function add(id, label, box, activate) {
    items.push({ id, label, ...box, activate });
  }

  if (adventureConfirmOpen) {
    add(
      "adventure-cancel",
      "Cancel",
      PATH_CONFIRM_BUTTONS.cancel,
      cancelAdventureConfirmation
    );

    add(
      "adventure-confirm",
      adventureConfirmAction === "restart"
        ? "Confirm Restart Adventure"
        : "Confirm End Adventure",
      PATH_CONFIRM_BUTTONS.confirm,
      confirmAdventureAction
    );

    KeyboardNavigation.update(
      "adventure-confirmation", items
    );

    return true;
  }

  switch (gameState) {
    case "pathSelection":
      PATH_BOSS_ROUTES.forEach((route, index) => {
        if (!isTerritoryUnlocked(selectedProfile, route.id)) {
          return;
        }

        add(
          "territory-" + route.id,
          route.name,
          pathTerritoryCardBox(index),
          () => {
            if (isTerritoryUnlocked(selectedProfile, route.id)) {
              pathSelectBossRoute(route.id);
            }
          }
        );
      });

      add(
        "territory-menu",
        "Main Menu",
        PATH_MENU_BUTTON,
        () => { gameState = "mainMenu"; }
      );

      break;

    case "pathMap":
      if (!pathRun) return false;

      for (const node of pathAvailableNodes()) {
        add(
          "path-node-" + node.id,
          node.kind === "Boss"
            ? "Boss encounter"
            : node.title + ", " + node.kind,
          pathNodeBounds(node),
          () => {
            if (pathAvailableNodes().some(
              candidate => candidate.id === node.id
            )) {
              pathSelectNode(node.id);
            }
          }
        );
      }

      add(
        "path-menu",
        "Main Menu",
        PATH_MENU_BUTTON,
        pathLeaveToMainMenu
      );

      break;

    case "pathEncounter": {
      if (!pathRun) return false;

      const offer =
        pathRun.eventOffers?.[pathRun.pendingNodeId];

      const offerLabel = offer
        ? `Accept ${offer.category} deal: ` +
          `plus ${offer.buffMagnitude} percent or ` +
          `${offer.curseMagnitude} percent ` +
          offer.attributeLabel +
          (offer.category === "dangerous"
            ? ", 5 percent chance of instant defeat"
            : "")
        : "Accept Deal";

      add(
        "event-accept",
        offerLabel,
        PATH_ENCOUNTER_BUTTONS.accept,
        pathAcceptEventOffer
      );

      add(
        "event-fight",
        "Fight Minion Instead",
        PATH_ENCOUNTER_BUTTONS.fight,
        pathDeclineEvent
      );

      add(
        "event-leave",
        "Return to Path",
        PATH_ENCOUNTER_BUTTONS.leave,
        pathReturnToMap
      );

      add(
        "event-back",
        "Back to Map",
        PATH_ENCOUNTER_BUTTONS.back,
        pathReturnToMap
      );

      break;
    }

    case "pathEventResult":
      add(
        "event-continue",
        "Continue",
        PATH_CONTINUE_BUTTON,
        pathContinueEventResult
      );

      break;

    case "pathEncounterVictory":
      add(
        "encounter-return",
        "Return to Path",
        PATH_RESULT_BUTTONS.single,
        () => {
          adventureResult = null;
          gameState = "pathMap";
        }
      );

      break;

    case "pathVictory":
      add(
        "victory-next",
        pathNextTerritoryId()
          ? "Next Territory"
          : "New Path",
        PATH_RESULT_BUTTONS.primary,
        pathStartNextTerritory
      );

      add(
        "victory-menu",
        "Main Menu",
        PATH_RESULT_BUTTONS.secondary,
        pathEndAdventure
      );

      break;

    case "pathDefeat":
      add(
        "defeat-new-path",
        "New Path",
        PATH_RESULT_BUTTONS.primary,
        () => {
          pathClearTemporaryRun();
          adventureResult = null;
          gameState = "pathSelection";
        }
      );

      add(
        "defeat-menu",
        "Main Menu",
        PATH_RESULT_BUTTONS.secondary,
        pathEndAdventure
      );

      break;

    default:
      return false;
  }

  if (pathSettingsAvailable()) {
    add(
      "adventure-settings",
      "Settings",
      PATH_SETTINGS_BUTTON,
      pathOpenSettings
    );
  }

  KeyboardNavigation.update(gameState, items);

  return true;
}
