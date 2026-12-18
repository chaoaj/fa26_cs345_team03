const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage();
    const errors = [];

    page.on("pageerror", error => {
      errors.push(error.message);
      console.error("BROWSER ERROR:", error.message);
    });

    const controls = page.locator(".ww-keyboard-control");

    async function activate(id) {
      await page.locator(
        `[data-control-id="${id}"]`
      ).focus();

      await page.keyboard.press("Enter");
    }

    async function waitReady() {
      await page.waitForFunction(
        () => combatPhase === "playerAction" &&
              !busy &&
              cardsToDeal === 0,
        null,
        { timeout: 120000 }
      );
    }

    async function handId(cardId) {
      const control = page.locator(
        '[data-control-id^="hand-"]'
      );

      await control.first().waitFor();

      const id = await page.evaluate(cardId => {
        const index = hand.findIndex(
          card => card.data.id === cardId
        );

        return document.querySelectorAll(
          '[data-control-id^="hand-"]'
        )[index]?.dataset.controlId;
      }, cardId);

      assert.ok(id, `Missing hand control: ${cardId}`);
      return id;
    }

    await page.goto(
      "http://127.0.0.1:8765/dev/combat/combat_testing.html"
      + "?tutorial&seed=12345"
    );

    await page.waitForSelector("canvas");
    await waitReady();

    await activate("tutorial-next");

    await page.waitForFunction(
      () => tutorialStep === 1
    );

    console.log("PASS: Keyboard advances tutorial");

    await page.waitForFunction(() =>
      document.querySelectorAll(
        '[data-control-id^="hand-"]'
      ).length === hand.length
    );

    assert.equal(await page.evaluate(() => hand.length), 7);

    console.log("PASS: All seven hand cards registered");

    await page.locator(
      '[data-control-id^="hand-"]'
    ).first().focus();

    await page.keyboard.press("2");

    const focusedId = await page.evaluate(
      () => document.activeElement.dataset.controlId
    );

    assert.equal(focusedId, await handId("swipe"));

    console.log("PASS: Number key selects correct hand card");

    // Play Swipe without Energy.
    await activate(await handId("swipe"));

    await page.waitForFunction(() =>
      board.some(card => card.data.id === "swipe")
    );

    console.log("PASS: Keyboard moves combat card into arena");

    const arenaCard = page.locator(
      '[data-control-id^="arena-"]'
    ).first();

    await arenaCard.waitFor();

    const beforeBlockedAttack = await page.evaluate(() => ({
      energy: player.energy,
      sanity: enemy.sanity,
      board: board.length
    }));

    await arenaCard.focus();
    await page.keyboard.press("Enter");

    assert.deepEqual(
      await page.evaluate(() => ({
        energy: player.energy,
        sanity: enemy.sanity,
        board: board.length
      })),
      beforeBlockedAttack
    );

    console.log("PASS: Unaffordable attack blocked");

    // Generate Energy using the keyboard.
    await activate(await handId("basicEnergy"));

    await page.waitForFunction(
      () => player.energy >= 1
    );

    await waitReady();

    console.log("PASS: Keyboard generates Energy");

    const attackBefore = await page.evaluate(() => ({
      energy: player.energy,
      sanity: enemy.sanity
    }));

    await arenaCard.focus();
    await page.keyboard.press("Enter");

    await page.waitForFunction(
      previous => enemy.sanity < previous,
      attackBefore.sanity
    );

    await waitReady();

    assert.equal(
      await page.evaluate(() => player.energy),
      attackBefore.energy - 1
    );

    console.log("PASS: Keyboard attack damages enemy");
    console.log("PASS: Correct Energy cost deducted");

    // Enter discard phase.
    await activate("combat-end-turn");

    await page.waitForFunction(
      () => combatPhase === "playerDiscard" &&
            !busy &&
            document.querySelector(
              '[data-control-id="combat-skipDiscard"]'
            ) !== null &&
            [...document.querySelectorAll(
              '[data-control-id^="hand-"]'
            )].every(el =>
              /Keep card|Selected for discard/.test(
                el.getAttribute("aria-label") || ""
              )
            )
    );

    console.log("PASS: Keyboard opens discard phase");

    const discardCard = page.locator(
      '[data-control-id^="hand-"]'
    ).first();

    await discardCard.focus();
    await page.keyboard.press("Space");

    console.log("Discard diagnostic:", await page.evaluate(() => ({
      phase: combatPhase,
      busy,
      selected: discardSelection.size,
      focused: document.activeElement?.getAttribute("aria-label"),
      handSize: hand.length,
      forced: discardForced,
      settingsOpen: SettingsScreen.isOpen()
    })));

    await page.waitForFunction(
      () => discardSelection.size === 1
    );

    console.log("PASS: Space selects card for discard");

    await discardCard.focus();
    await page.keyboard.press("Space");

    await page.waitForFunction(
      () => discardSelection.size === 0
    );

    console.log("PASS: Space deselects card");

    await activate("combat-cancelDiscard");
    await waitReady();

    console.log("PASS: Keyboard cancels discard phase");

    await activate("combat-end-turn");

    await page.waitForFunction(
      () => combatPhase === "playerDiscard" &&
            !busy &&
            document.querySelector(
              '[data-control-id="combat-skipDiscard"]'
            ) !== null &&
            [...document.querySelectorAll(
              '[data-control-id^="hand-"]'
            )].every(el =>
              /Keep card|Selected for discard/.test(
                el.getAttribute("aria-label") || ""
              )
            )
    );

    await discardCard.focus();
    await page.keyboard.press("Enter");

    await page.waitForFunction(
      () => discardSelection.size === 1
    );

    await activate("combat-confirmDiscard");

    await page.waitForFunction(
      () => combatPhase !== "playerDiscard"
    );

    console.log("PASS: Keyboard confirms discard");

    await waitReady();

    console.log("PASS: Enemy turn completes and player regains control");

    // Verify settings pause through the keyboard.
    await activate("combat-settings");

    await page.waitForFunction(
      () => SettingsScreen.isOpen()
    );

    console.log("PASS: Keyboard opens combat settings");

    await page.keyboard.press("Escape");

    await page.waitForFunction(
      () => !SettingsScreen.isOpen()
    );

    console.log("PASS: Escape resumes combat");

    // Confirm fast simulation has no keyboard controls.
    await page.goto(
      "http://127.0.0.1:8765/dev/combat/combat_testing.html"
      + "?class=bear&boss=corruptedBear&simulation=fast&seed=12345"
    );

    await page.waitForFunction(
      () => typeof SIMULATION_MODE !== "undefined" &&
            SIMULATION_MODE &&
            Boolean(player && enemy)
    );

    assert.equal(await controls.count(), 0);

    console.log("PASS: Accelerated simulation excludes keyboard controls");

    assert.deepEqual(errors, []);

    console.log("PASS: Zero uncaught JavaScript errors");
    console.log("\nALL COMBAT KEYBOARD CHECKS PASSED");

  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
