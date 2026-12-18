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

    const focused = () => page.evaluate(
      () => document.activeElement?.getAttribute("aria-label")
    );

    await page.goto("http://127.0.0.1:8765/dev/index.html");

    await page.waitForSelector("canvas", {
      timeout: 60000
    });

    await page.keyboard.press("Enter");

    await page.waitForFunction(
      () => gameState === "profileSelection"
    );

    console.log("PASS: Enter opens profile selection");

    await controls.first().waitFor();

    assert.equal(await controls.count(), 4);

    console.log("PASS: Three profile slots and Back registered");

    await page.keyboard.press("Tab");

    assert.equal(await focused(), "Create profile 1");

    console.log("PASS: Native Tab navigation");

    await page.keyboard.press("ArrowDown");

    assert.equal(await focused(), "Create profile 2");

    console.log("PASS: Arrow key navigation");

    await page.keyboard.press("s");

    assert.equal(await focused(), "Create profile 3");

    console.log("PASS: WASD navigation");

    await page.keyboard.press("1");

    assert.equal(await focused(), "Create profile 1");

    console.log("PASS: Number key navigation");

    await page.keyboard.press("Tab");

    assert.equal(await focused(), "Create profile 2");

    await page.keyboard.press("Shift+Tab");

    assert.equal(await focused(), "Create profile 1");

    console.log("PASS: Forward and reverse Tab navigation");

    await page.keyboard.press("Enter");

    await page.waitForFunction(
      () => creatingProfile === true
    );

    await page.waitForFunction(
      () => document.querySelectorAll(
        ".ww-keyboard-control"
      ).length === 0
    );

    console.log("PASS: Profile creation modal takes priority");

    await page.keyboard.type("WASD123");

    await page.keyboard.press("Enter");

    await page.waitForFunction(
      () => gameState === "mainMenu",
      { timeout: 30000 }
    );

    assert.equal(
      await page.evaluate(() => selectedProfile.name),
      "WASD123"
    );

    console.log("PASS: Profile text entry preserved");

    await page.waitForFunction(
      () => document.querySelectorAll(
        ".ww-keyboard-control"
      ).length === 7
    );

    console.log("PASS: All seven main menu controls registered");

    await controls.first().focus();
    await page.keyboard.press("3");

    assert.equal(await focused(), "Choose Class");

    await page.keyboard.press("Enter");

    await page.waitForFunction(
      () => gameState === "classSelection"
    );

    console.log("PASS: Keyboard opens class selection");

    await page.waitForFunction(
      () => document.querySelectorAll(
        ".ww-keyboard-control"
      ).length >= 4
    );

    await controls.first().focus();
    await page.keyboard.press("4");

    assert.equal(await focused(), "Wolf Class");

    await page.keyboard.press("Enter");

    await page.waitForFunction(
      () => csSelected === 3 && csStoryOpen === 3
    );

    console.log("PASS: Keyboard selects Wolf class");

    await page.waitForFunction(
      () => document.querySelectorAll(
        ".ww-keyboard-control"
      ).length === 1
    );

    await controls.first().focus();
    await page.keyboard.press("Enter");

    await page.waitForFunction(
      () => csStoryOpen === -1
    );

    console.log("PASS: Keyboard dismisses class story");

    const continueButton = page.getByRole(
      "button", { name: "Continue", exact: true }
    );

    await continueButton.focus();
    await page.keyboard.press("Enter");

    await page.waitForFunction(
      () => gameState === "mainMenu"
    );

    assert.equal(
      await page.evaluate(() => getSelectedClassId()),
      "wolf"
    );

    console.log("PASS: Keyboard confirms and saves class");

    assert.deepEqual(errors, []);

    console.log("PASS: Zero uncaught JavaScript errors");

    console.log("\nALL KEYBOARD NAVIGATION CHECKS PASSED");

  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
