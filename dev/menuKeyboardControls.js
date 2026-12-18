/**
 * Keyboard controls for primary game screens.
 */

function updateMenuKeyboardControls() {
  if (SettingsScreen.isOpen()) return;

  if (updateAdventureKeyboardControls()) return;

  if (adventureConfirmOpen) {
    KeyboardNavigation.clear();
    return;
  }

  const items = [];

  function add(id, label, box, activate) {
    items.push({ id, label, ...box, activate });
  }

  switch (gameState) {
    case "deckBuilder":
      updateDeckKeyboardControls();
      return;

    case "achievements":
      AchievementScreen.updateKeyboardControls();
      return;

    case "mainMenu":
      MM_BUTTONS.forEach((item, index) => {
        add(
          "menu-" + index,
          item.label,
          mmButtonBox(index),
          () => mmActivateButton(index)
        );
      });
      break;

    case "profileSelection":
      if (creatingProfile || deletingProfile) {
        KeyboardNavigation.clear();
        return;
      }

      for (let i = 0; i < MAX_PROFILES; i++) {
        const profile = profiles[i];
        const y = 195 + i * 105;

        add(
          "profile-" + i,
          profile
            ? "Select profile " + profile.name
            : "Create profile " + (i + 1),
          { x: 230, y, w: profile ? 425 : 540, h: 82 },
          () => {
            if (profiles[i]) {
              enterProfileMainMenu(profiles[i]);
            } else {
              openCreateProfile(i);
            }
          }
        );

        if (profile) {
          add(
            "delete-profile-" + i,
            "Delete profile " + profile.name,
            { x: 665, y: y + 22, w: 80, h: 38 },
            () => openDeleteProfile(i)
          );
        }
      }

      add(
        "profile-back",
        "Back",
        { x: 430, y: 525, w: 140, h: 45 },
        returnFromProfileSelection
      );
      break;

    case "classSelection":
      if (csStoryOpen >= 0) {
        add(
          "close-class-story",
          "Close " + CS_CARDS[csStoryOpen].name + " story",
          csStoryBox(),
          () => { csStoryOpen = -1; }
        );
        KeyboardNavigation.update("classStory", items);
        return;
      }

      CS_CARDS.forEach((card, index) => {
        add(
          "class-" + card.id,
          card.name,
          {
            x: csCardX(index),
            y: CS_CARD_Y,
            w: CS_CARD_W,
            h: CS_CARD_H
          },
          () => {
            playButtonSound();
            csSelected = index;
            csStoryOpen = index;
            csSaveError = "";
          }
        );
      });

      if (csSelected >= 0 && selectedProfile) {
        add(
          "class-continue",
          "Continue",
          csDoneBox(),
          () => {
            if (!setSelectedClassId(CS_CARDS[csSelected].id)) {
              csSaveError = "Unable to save selected class.";
              return;
            }

            playButtonSound();
            gameState = CS_NEXT_STATE;
          }
        );
      }
      break;

    default:
      KeyboardNavigation.clear();
      return;
  }

  KeyboardNavigation.update(gameState, items);
}
