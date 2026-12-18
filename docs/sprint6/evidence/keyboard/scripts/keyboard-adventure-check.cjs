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

    async function activate(id) {
      const control = page.locator(
        `.ww-keyboard-control[data-control-id="${id}"]`
      );

      await control.focus();
      await page.keyboard.press("Enter");
    }

    async function waitState(state) {
      await page.waitForFunction(
        expected => gameState === expected,
        state
      );
    }

    await page.goto(
      "http://127.0.0.1:8765/dev/index.html"
    );

    await page.waitForSelector("canvas");
    await page.keyboard.press("Enter");

    await waitState("profileSelection");

    await page.getByRole("button", {
      name: "Create profile 1",
      exact: true
    }).focus();

    await page.keyboard.press("Enter");

    await page.waitForFunction(() =>
      creatingProfile &&
      document.querySelectorAll(
        ".ww-keyboard-control"
      ).length === 0
    );

    await page.keyboard.type("AdventureQA");
    await page.keyboard.press("Enter");

    await waitState("mainMenu");

    await page.getByRole("button", {
      name: "Continue Adventure",
      exact: true
    }).focus();

    await page.keyboard.press("Enter");

    await waitState("pathSelection");

    console.log("PASS: Keyboard opens territory selection");

    await page.waitForFunction(() =>
      document.querySelectorAll(
        '[data-control-id^="territory-"]'
      ).length >= 2
    );

    const territoryIds = await page.evaluate(() =>
      [...document.querySelectorAll(
        '[data-control-id^="territory-"]'
      )]
        .map(el => el.dataset.controlId)
        .filter(id => id !== "territory-menu")
    );

    const expectedTerritories = await page.evaluate(() =>
      PATH_BOSS_ROUTES
        .filter(route =>
          isTerritoryUnlocked(selectedProfile, route.id)
        )
        .map(route => "territory-" + route.id)
    );

    assert.deepEqual(territoryIds, expectedTerritories);

    console.log("PASS: Only unlocked territories registered");

    await activate(territoryIds[0]);
    await waitState("pathMap");

    console.log("PASS: Keyboard selects unlocked territory");

    await page.waitForSelector(
      '[data-control-id^="path-node-"]'
    );

    const registeredNodes = await page.evaluate(() =>
      [...document.querySelectorAll(
        '[data-control-id^="path-node-"]'
      )].map(el => el.dataset.controlId)
    );

    const availableNodes = await page.evaluate(() =>
      pathAvailableNodes().map(
        node => "path-node-" + node.id
      )
    );

    assert.deepEqual(registeredNodes, availableNodes);

    console.log("PASS: Only available path nodes registered");

    const eventId = await page.evaluate(() =>
      pathAvailableNodes().find(
        node => node.kind === "Event"
      )?.id
    );

    assert.ok(eventId, "Expected an available event");

    await activate("path-node-" + eventId);
    await waitState("pathEncounter");

    console.log("PASS: Keyboard opens event offer");

    const offerBefore = await page.evaluate(() =>
      JSON.stringify(
        pathRun.eventOffers[pathRun.pendingNodeId]
      )
    );

    await activate("event-leave");
    await waitState("pathMap");

    await activate("path-node-" + eventId);
    await waitState("pathEncounter");

    const offerAfter = await page.evaluate(() =>
      JSON.stringify(
        pathRun.eventOffers[pathRun.pendingNodeId]
      )
    );

    assert.equal(offerBefore, offerAfter);

    console.log("PASS: Returning preserves the original offer");

    await activate("event-back");
    await waitState("pathMap");

    await activate("adventure-settings");

    await page.waitForFunction(
      () => SettingsScreen.isOpen()
    );

    console.log("PASS: Keyboard opens adventure settings");

    await page.keyboard.press("Escape");

    await page.waitForFunction(
      () => !SettingsScreen.isOpen()
    );

    console.log("PASS: Escape closes adventure settings");

    const runBefore = await page.evaluate(
      () => pathRun.runId
    );

    await activate("path-menu");
    await waitState("mainMenu");

    await page.getByRole("button", {
      name: "Continue Adventure",
      exact: true
    }).focus();

    await page.keyboard.press("Enter");
    await waitState("pathMap");

    assert.equal(
      await page.evaluate(() => pathRun.runId),
      runBefore
    );

    console.log("PASS: Leaving and resuming preserves run");

    assert.deepEqual(errors, []);

    console.log("PASS: Zero uncaught JavaScript errors");
    console.log("\nALL ADVENTURE KEYBOARD CHECKS PASSED");

  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
