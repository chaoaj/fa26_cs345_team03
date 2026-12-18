const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage();
    const errors = [];
    let passed = 0;

    page.on("pageerror", error => {
      errors.push(error.message);
      console.error("BROWSER ERROR:", error.message);
    });

    function pass(message) {
      passed++;
      console.log("PASS:", message);
    }

    async function activeId() {
      return page.evaluate(() =>
        document.activeElement?.dataset.controlId || null
      );
    }

    async function waitFocus() {
      await page.waitForFunction(() =>
        !!document.activeElement?.dataset.controlId
      );
    }

    async function navigateTo(id) {
      await page.waitForSelector(
        `[data-control-id="${id}"]`,
        { state: "attached" }
      );

      for (let i = 0; i < 100; i++) {
        if (await activeId() === id) return;

        await page.keyboard.press("Tab");
        await page.waitForTimeout(35);
      }

      throw new Error(
        "Could not reach " + id +
        " using Tab. Active: " + await activeId()
      );
    }

    async function activate(id) {
      await navigateTo(id);
      await page.keyboard.press("Enter");
    }

    async function screen(name) {
      await page.waitForFunction(
        expected => gameState === expected,
        name
      );

      await page.waitForTimeout(150);
    }

    await page.goto(
      "http://127.0.0.1:8765/dev/index.html"
    );

    await page.waitForSelector("canvas");

    await page.keyboard.press("Enter");

    await screen("profileSelection");

    await navigateTo("profile-0");

    pass("Startup reaches profile selection using keyboard");

    await page.keyboard.press("Enter");

    await page.waitForFunction(() =>
      creatingProfile &&
      document.querySelectorAll(
        ".ww-keyboard-control"
      ).length === 0
    );

    await page.keyboard.type("WASD123");
    await page.keyboard.press("Enter");

    await screen("mainMenu");
    await waitFocus();

    pass("Profile creation restores keyboard focus");

    await activate("menu-2");

    await screen("classSelection");
    await waitFocus();

    pass("Class selection receives automatic focus");

    await activate("class-wolf");

    await page.waitForFunction(() =>
      document.activeElement?.dataset.controlId ===
      "close-class-story"
    );

    pass("Class story receives automatic focus");

    await page.keyboard.press("Enter");

    await page.waitForFunction(() =>
      csStoryOpen < 0 &&
      document.activeElement?.dataset.controlId ===
      "class-wolf"
    );

    pass("Closing story restores selected class");

    await activate("class-continue");

    await screen("mainMenu");

    await page.waitForFunction(() =>
      document.activeElement?.dataset.controlId === "menu-2"
    );

    pass("Main menu restores previous selection");

    await activate("menu-4");

    await screen("achievements");
    await waitFocus();

    pass("Achievements receives automatic focus");

    await activate("achievement-category-wolf");

    await page.waitForFunction(() =>
      document.activeElement?.dataset.controlId ===
      "achievement-category-wolf" &&
      document.activeElement.getAttribute(
        "aria-label"
      ).includes(", selected")
    );

    pass("Achievement category change preserves focus");

    await activate("achievement-next");

    await page.waitForSelector(
      '[data-control-id="achievement-previous"]',
      { state: "attached" }
    );

    await waitFocus();

    pass("Achievement pagination retains keyboard access");

    await activate("achievement-back");

    await screen("mainMenu");

    await page.waitForFunction(() =>
      document.activeElement?.dataset.controlId === "menu-4"
    );

    pass("Achievements returns focus to main menu");

    await activate("menu-1");

    await screen("deckBuilder");
    await waitFocus();

    pass("Deck builder receives automatic focus");

    await activate("deck-delete");

    await page.waitForFunction(() =>
      dbDeleteModalOpen &&
      document.activeElement?.dataset.controlId ===
      "deck-delete-cancel"
    );

    pass("Deletion confirmation defaults to Cancel");

    await page.keyboard.press("Enter");

    await page.waitForFunction(() =>
      !dbDeleteModalOpen &&
      document.activeElement?.dataset.controlId ===
      "deck-delete"
    );

    pass("Cancel restores previous deck builder focus");

    await activate("deck-back");

    await screen("mainMenu");

    await page.waitForFunction(() =>
      document.activeElement?.dataset.controlId === "menu-1"
    );

    pass("Deck builder returns focus to main menu");

    await activate("menu-1");
    await screen("deckBuilder");

    const originalDeckId = await page.evaluate(
      () => dbDeck.id
    );

    const savedDeckExists = id => page.evaluate(
      deckId => loadSavedDecks().some(
        deck => deck.id === deckId
      ),
      id
    );

    assert.equal(
      await savedDeckExists(originalDeckId),
      true
    );

    await activate("deck-delete");

    await navigateTo("deck-delete-confirm");

    await page.keyboard.down("Enter");
    await page.waitForTimeout(600);

    await page.keyboard.press("Shift+Tab");

    await page.waitForTimeout(1800);
    await page.keyboard.up("Enter");

    assert.equal(
      await savedDeckExists(originalDeckId),
      true
    );

    assert.equal(
      await page.evaluate(() => dbDeleteModalOpen),
      true
    );

    pass("Moving focus away interrupts deletion");

    await navigateTo("deck-delete-confirm");

    await page.keyboard.down("Space");
    await page.waitForTimeout(600);
    await page.keyboard.up("Space");

    await page.waitForTimeout(1200);

    assert.equal(
      await savedDeckExists(originalDeckId),
      true
    );

    pass("Releasing Space early preserves deck");

    await page.keyboard.down("Enter");
    await page.waitForTimeout(800);

    assert.equal(
      await savedDeckExists(originalDeckId),
      true
    );

    pass("Deletion cannot occur before hold threshold");

    await page.waitForTimeout(1200);
    await page.keyboard.up("Enter");

    await page.waitForFunction(
      () => !dbDeleteModalOpen
    );

    assert.equal(
      await savedDeckExists(originalDeckId),
      false
    );

    pass("Sustained keyboard hold deletes test deck");

    assert.notEqual(
      await page.evaluate(() => dbDeck.id),
      originalDeckId
    );

    assert.equal(
      await page.evaluate(() => dbDeck.cards.length),
      40
    );

    pass("Starter deck replacement remains intact");

    await waitFocus();

    pass("Keyboard focus restored after deletion");

    assert.equal(errors.length, 0);

    console.log("\n========== FINAL RESULTS ==========");
    console.log("Functional checks passed:", passed);
    console.log("Uncaught JavaScript errors:", errors.length);
    console.log("Programmatic focus calls: 0");
    console.log("Mouse interactions: 0");

  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
