/**
 * Keyboard navigation for the deck builder.
 * Existing deck validation and persistence remain authoritative.
 */

function updateDeckKeyboardControls() {
  const items = [];

  function add(id, label, x, y, w, h, action) {
    items.push({
      id, label, x, y, w, h,
      activate: () => {
        if (gameState !== "deckBuilder") return;
        if (SettingsScreen.isOpen()) return;

        if (
          dbNamingModalOpen ||
          dbRenameModalOpen ||
          dbDeleteModalOpen ||
          dbExitModalOpen
        ) return;

        playButtonSound();
        action();
      }
    });
  }

  function modalButton(id, label, x, y, w, h, activate) {
    items.push({ id, label, x, y, w, h, activate });
  }

  // Existing keyboard text entry remains authoritative.
  if (dbNamingModalOpen || dbRenameModalOpen) {
    KeyboardNavigation.clear();
    return;
  }

  if (dbDeleteModalOpen) {
    modalButton(
      "deck-delete-cancel", "Cancel",
      305, 397, 175, 43,
      dbCloseDeleteModal
    );

    items.push({
      id: "deck-delete-confirm",
      label: "Hold Enter or Space for 1.6 seconds to delete deck",
      x: 520, y: 397, w: 175, h: 43,
      type: "hold"
    });

    KeyboardNavigation.update("deck-delete-confirmation", items);
    return;
  }

  if (dbExitModalOpen) {
    const valid = validateFullDeck(
      dbDeck, dbGetProfileAchievements()
    ).valid;

    modalButton(
      "deck-exit-cancel", "Cancel",
      427, 400, 145, 43,
      dbCloseExitModal
    );

    if (valid) {
      modalButton(
        "deck-exit-save", "Save and Leave",
        267, 400, 145, 43,
        dbSaveAndLeave
      );
    }

    if (dbHasSavedVersion() || valid) {
      modalButton(
        "deck-exit-discard", "Discard Changes and Leave",
        587, 400, 145, 43,
        dbDiscardAndLeave
      );
    }

    KeyboardNavigation.update("deck-exit-confirmation", items);
    return;
  }

  const saved = DB_LAYOUT.saved;
  const collection = DB_LAYOUT.collection;
  const deck = DB_LAYOUT.deck;

  add(
    "deck-back", "Back",
    14, 19, 100, 34,
    dbLeaveToMainMenu
  );

  if (
    loadSavedDecks().length <
    DECK_BUILDER_RULES.maxSavedDecks
  ) {
    add(
      "deck-new", "New Deck",
      saved.x + 10, saved.y + 43,
      saved.w - 20, 31,
      dbNewDeck
    );
  }

  dbVisibleSavedDecks().forEach((entry, index) => {
    add(
      "deck-saved-" + entry.id,
      "Load " + entry.name,
      saved.x + 9,
      saved.y + 88 + index * 37,
      saved.w - 18, 32,
      () => dbLoadSavedDeck(entry)
    );
  });

  add(
    "deck-rename", "Rename Deck",
    saved.x + 10, saved.y + 435, 80, 30,
    dbRenameCurrentDeck
  );

  add(
    "deck-delete", "Delete Deck",
    saved.x + 100, saved.y + 435, 80, 30,
    dbDeleteCurrentDeck
  );

  add(
    "deck-save", "Save Deck",
    saved.x + 10, saved.y + 475, 80, 32,
    dbSaveCurrentDeck
  );

  if (dbDeck && dbDeck.id !== dbEquippedDeckId) {
    add(
      "deck-equip", "Equip Deck",
      saved.x + 100, saved.y + 475, 80, 32,
      dbEquipCurrentDeck
    );
  }

  function selectTab(tab) {
    if (dbPageTurn) return;

    dbTab = tab;
    dbCollectionScroll = 0;
    dbHoverCard = null;
    dbPreviousHoverId = null;
  }

  add(
    "deck-combat-tab",
    "Combat Cards" +
      (dbTab === "combat" ? ", selected" : ""),
    collection.x + 104, collection.y + 45,
    140, 32,
    () => selectTab("combat")
  );

  add(
    "deck-energy-tab",
    "Energy Cards" +
      (dbTab === "energy" ? ", selected" : ""),
    collection.x + 263, collection.y + 45,
    140, 32,
    () => selectTab("energy")
  );

  if (!dbPageTurn) {
    const layout = dbPageButtonLayout();
    const current = dbCurrentPage();

    let x = layout.startX;

    if (current > 0) {
      add(
        "deck-previous-page", "Previous Page",
        x, layout.y, layout.arrowW, 26,
        () => dbChangePage(dbCurrentPage() - 1)
      );
    }

    x += layout.arrowW + layout.gap;

    for (let i = 0; i < layout.total; i++) {
      add(
        "deck-page-" + i,
        "Collection Page " + (i + 1) +
          (i === current ? ", selected" : ""),
        x, layout.y, layout.buttonW, 26,
        () => dbChangePage(i)
      );

      x += layout.buttonW + layout.gap;
    }

    if (current < layout.total - 1) {
      add(
        "deck-next-page", "Next Page",
        x, layout.y, layout.arrowW, 26,
        () => dbChangePage(dbCurrentPage() + 1)
      );
    }

    dbCollectionCards()
      .slice(
        dbCollectionScroll,
        dbCollectionScroll + DB_VISIBLE_CARDS
      )
      .forEach((card, index) => {
        const position = dbCollectionPosition(
          dbCollectionScroll + index
        );

        const locked = dbIsCardLocked(card);

        add(
          "deck-add-" + card.id,
          card.name +
            (locked
              ? ", Locked. " +
                dbAchievementRequirement(card)
              : ", Add to deck"),
          position.x, position.y,
          DB_CARD_LAYOUT.w,
          DB_CARD_LAYOUT.h,
          () => {
            if (dbPageTurn) return;

            if (dbIsCardLocked(card)) {
              dbSetMessage(
                dbAchievementRequirement(card),
                true
              );
              return;
            }

            const result = addCardToDeck(
              dbDeck,
              card.id,
              dbGetProfileAchievements()
            );

            if (result.success) dbDirty = true;

            dbSetMessage(
              result.message,
              !result.success
            );
          }
        );
      });
  }

  const entries = dbDeckEntries();

  entries
    .slice(dbListScroll, dbListScroll + 12)
    .forEach((entry, index) => {
      if (entry.type === "heading") return;

      add(
        "deck-remove-" + entry.id,
        "Remove " + entry.name,
        deck.x + 10,
        deck.y + 143 + index * 25,
        deck.w - 20, 23,
        () => {
          if (dbPageTurn) return;

          if (removeCardFromDeck(dbDeck, entry.id)) {
            dbDirty = true;
            dbSetMessage(entry.name + " removed.");
          }
        }
      );
    });

  if (dbSavedScroll > 0) {
    add(
      "deck-saved-scroll-up", "Scroll saved decks up",
      saved.x + saved.w - 20, saved.y + 80, 18, 25,
      () => { dbSavedScroll--; }
    );
  }

  if (dbSavedScroll < Math.max(0, dbSavedDecks.length - 8)) {
    add(
      "deck-saved-scroll-down", "Scroll saved decks down",
      saved.x + saved.w - 20, saved.y + 370, 18, 25,
      () => { dbSavedScroll++; }
    );
  }

  if (dbListScroll > 0) {
    add(
      "deck-list-scroll-up", "Scroll current deck up",
      deck.x + deck.w - 20, deck.y + 140, 18, 25,
      () => { dbListScroll--; }
    );
  }

  if (dbListScroll < Math.max(0, entries.length - 12)) {
    add(
      "deck-list-scroll-down", "Scroll current deck down",
      deck.x + deck.w - 20, deck.y + 425, 18, 25,
      () => { dbListScroll++; }
    );
  }

  KeyboardNavigation.update("deckBuilder", items);
}
