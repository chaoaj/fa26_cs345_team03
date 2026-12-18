const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage();
    const errors = new Set();

    page.on("pageerror", error => {
      if (!errors.has(error.message)) {
        console.error("BROWSER ERROR:", error.message);
        errors.add(error.message);
      }
    });

    async function activate(label) {
      await page.getByRole("button", {
        name: label,
        exact: true
      }).focus();

      await page.keyboard.press("Enter");
    }

    async function inspectScreen(state) {
      await page.waitForFunction(
        expected => gameState === expected,
        state
      );

      await page.waitForTimeout(750);

      const result = await page.evaluate(() => ({
        screen: gameState,
        controls: [...document.querySelectorAll(
          ".ww-keyboard-control"
        )].map(el => ({
          id: el.dataset.controlId,
          label: el.getAttribute("aria-label"),
          x: Math.round(el.getBoundingClientRect().x),
          y: Math.round(el.getBoundingClientRect().y),
          w: Math.round(el.getBoundingClientRect().width),
          h: Math.round(el.getBoundingClientRect().height)
        }))
      }));



      return result;
    }

    await page.goto(
      "http://127.0.0.1:8765/dev/index.html"
    );

    await page.waitForSelector("canvas");
    await page.keyboard.press("Enter");

    await activate("Create profile 1");

    await page.waitForFunction(() =>
      creatingProfile &&
      document.querySelectorAll(
        ".ww-keyboard-control"
      ).length === 0
    );

    await page.keyboard.type("FinalKeyboardQA");
    await page.keyboard.press("Enter");

    await page.waitForFunction(
      () => gameState === "mainMenu"
    );

    console.log("PASS: Test profile created");

    await activate("Choose Class");

    await page.waitForFunction(
      () => gameState === "classSelection"
    );

    await activate("Wolf Class");

    await page.waitForFunction(
      () => csStoryOpen === 3
    );

    await page.waitForFunction(() =>
      document.querySelectorAll(
        ".ww-keyboard-control"
      ).length === 1
    );

    await page.locator(
      ".ww-keyboard-control"
    ).first().focus();

    await page.keyboard.press("Enter");
    await activate("Continue");

    await page.waitForFunction(
      () => gameState === "mainMenu"
    );

    console.log("PASS: Wolf class selected");

    console.log("\n========== ACHIEVEMENTS ==========");

    await activate("Achievements");

    const achievements = await inspectScreen(
      "achievements"
    );

    console.log(
      "Achievement controls:",
      achievements.controls.length
    );


    async function activateId(id) {
      await page.locator(
        `[data-control-id="${id}"]`
      ).focus();

      await page.keyboard.press("Enter");
    }

    await activateId("achievement-category-wolf");

    await page.waitForFunction(() =>
      document.querySelector(
        '[data-control-id="achievement-category-wolf"]'
      )?.getAttribute("aria-label").includes(", selected")
    );

    console.log("PASS: Keyboard switches achievement category");

    const entryIds = () => page.evaluate(() =>
      [...document.querySelectorAll(
        '[data-control-id^="achievement-entry-"]'
      )].map(el => el.dataset.controlId)
    );

    const firstPage = await entryIds();

    await activateId("achievement-next");

    await page.waitForFunction(previous =>
      JSON.stringify([...document.querySelectorAll(
        '[data-control-id^="achievement-entry-"]'
      )].map(el => el.dataset.controlId)) !==
      JSON.stringify(previous),
      firstPage
    );

    console.log("PASS: Achievement next page");

    await activateId("achievement-previous");

    await page.waitForFunction(previous =>
      JSON.stringify([...document.querySelectorAll(
        '[data-control-id^="achievement-entry-"]'
      )].map(el => el.dataset.controlId)) ===
      JSON.stringify(previous),
      firstPage
    );

    console.log("PASS: Achievement previous page");

    await page.keyboard.press("Escape");

    await page.waitForFunction(
      () => gameState === "mainMenu"
    );

    console.log("\n========== DECK BUILDER ==========");

    await activate("Deck Builder");

    const deck = await inspectScreen("deckBuilder");

    console.log(
      "Deck builder controls:",
      deck.controls.length
    );


    const deckSnapshot = () => page.evaluate(
      () => JSON.stringify({
        ...dbDeck,
        cards: [...dbDeck.cards].sort()
      })
    );

    const original = await deckSnapshot();

    await activateId("deck-add-predatoryInstinct");

    assert.equal(await deckSnapshot(), original);

    console.log("PASS: Locked card cannot be added");

    await activateId("deck-remove-fangStrike");

    await page.waitForFunction(previous =>
      JSON.stringify({
        ...dbDeck,
        cards: [...dbDeck.cards].sort()
      }) !== previous,
      original
    );

    console.log("PASS: Keyboard removes card");

    await activateId("deck-add-fangStrike");

    console.log("Restoration diagnostic:", {
      expected: JSON.parse(original),
      actual: JSON.parse(await deckSnapshot())
    });


    await page.waitForFunction(previous =>
      JSON.stringify({
        ...dbDeck,
        cards: [...dbDeck.cards].sort()
      }) === previous,
      original
    );

    console.log("PASS: Keyboard restores removed card");

    await activateId("deck-energy-tab");

    await page.waitForFunction(() =>
      dbTab === "energy" &&
      document.querySelector(
        '[data-control-id="deck-add-basicEnergy"]'
      )
    );

    console.log("PASS: Energy collection filter");

    await activateId("deck-combat-tab");

    await page.waitForFunction(() =>
      dbTab === "combat" &&
      document.querySelector(
        '[data-control-id="deck-add-fangStrike"]'
      )
    );

    console.log("PASS: Combat collection filter");

    await activateId("deck-list-scroll-down");

    await page.waitForFunction(() => dbListScroll > 0);

    console.log("PASS: Current deck scrolls down");

    await activateId("deck-list-scroll-up");

    await page.waitForFunction(() => dbListScroll === 0);

    console.log("PASS: Current deck scrolls up");

    await activateId("deck-delete");

    await page.waitForFunction(() =>
      dbDeleteModalOpen &&
      document.querySelector(
        '[data-control-id="deck-delete-confirm"]'
      )
    );

    const deleteButton = page.locator(
      '[data-control-id="deck-delete-confirm"]'
    );

    await deleteButton.focus();
    await page.keyboard.press("Enter");

    await page.waitForTimeout(1800);

    assert.equal(
      await page.evaluate(() => dbDeleteModalOpen),
      true
    );

    assert.equal(await deckSnapshot(), original);

    console.log("PASS: Brief Enter press cannot delete deck");

    await deleteButton.focus();
    await page.keyboard.down("Space");
    await page.waitForTimeout(500);
    await page.keyboard.up("Space");

    await page.waitForTimeout(1200);

    assert.equal(
      await page.evaluate(() => dbDeleteModalOpen),
      true
    );

    assert.equal(await deckSnapshot(), original);

    console.log("PASS: Early release prevents deletion");

    await activateId("deck-delete-cancel");

    await page.waitForFunction(() => !dbDeleteModalOpen);

    console.log("PASS: Keyboard cancels deck deletion");

    console.log("\n========== RUNTIME SUMMARY ==========");

    console.log("Unique browser errors:", errors.size);

    for (const error of errors) {
      console.log("-", error);
    }

    assert.equal(errors.size, 0);

    assert.ok(achievements.controls.some(
      item => item.id === "achievement-back"
    ));

    assert.ok(deck.controls.some(
      item => item.id === "deck-back"
    ));

    console.log("PASS: Both screens register keyboard controls");

  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
