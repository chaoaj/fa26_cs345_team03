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

    async function checkSettings(prefix) {
      await page.waitForFunction(
        () => SettingsScreen.isOpen()
      );

      const music = page.getByRole("slider", {
        name: "Music Volume",
        exact: true
      });

      await music.waitFor();

      assert.equal(
        await page.getByRole("slider").count(), 3
      );

      console.log(`PASS: ${prefix} registers all three sliders`);

      await page.evaluate(() => MusicManager.setVolume(0.5));
      await music.focus();

      await page.keyboard.press("ArrowRight");

      assert.equal(
        Math.round(await page.evaluate(
          () => MusicManager.getVolume() * 100
        )), 55
      );

      await page.keyboard.press("a");

      assert.equal(
        Math.round(await page.evaluate(
          () => MusicManager.getVolume() * 100
        )), 50
      );

      console.log(`PASS: ${prefix} music adjustment`);

      await page.keyboard.press("Tab");

      assert.equal(
        await page.evaluate(() =>
          document.activeElement.getAttribute("aria-label")
        ),
        "Toggle music mute"
      );

      const mutedBefore = await page.evaluate(
        () => MusicManager.isMuted()
      );

      await page.keyboard.press("Space");

      assert.equal(
        await page.evaluate(() => MusicManager.isMuted()),
        !mutedBefore
      );

      console.log(`PASS: ${prefix} Tab and Space activation`);

      const brightness = page.getByRole("slider", {
        name: "Brightness",
        exact: true
      });

      await page.evaluate(
        () => SettingsManager.setBrightness(100)
      );

      await brightness.focus();
      await page.keyboard.press("d");

      assert.equal(
        await page.evaluate(
          () => SettingsManager.getBrightness()
        ), 105
      );

      await page.keyboard.press("ArrowLeft");

      assert.equal(
        await page.evaluate(
          () => SettingsManager.getBrightness()
        ), 100
      );

      console.log(`PASS: ${prefix} brightness adjustment`);

      const effects = page.getByRole("slider", {
        name: "Sound Effects",
        exact: true
      });

      await page.evaluate(
        () => SoundManager.setVolume(0.5)
      );

      await effects.focus();
      await page.keyboard.press("ArrowRight");

      assert.equal(
        Math.round(await page.evaluate(
          () => SoundManager.getVolume() * 100
        )), 55
      );

      console.log(`PASS: ${prefix} sound effects adjustment`);

      await page.getByRole("button", {
        name: "Restore Defaults",
        exact: true
      }).focus();

      await page.keyboard.press("Enter");

      console.log(`PASS: ${prefix} Restore Defaults activation`);
    }

    // Main game settings.
    await page.goto(
      "http://127.0.0.1:8765/dev/index.html"
    );

    await page.waitForSelector("canvas", {
      timeout: 60000
    });

    await page.keyboard.press("Enter");

    await page.getByRole("button", {
      name: "Create profile 1",
      exact: true
    }).focus();

    await page.keyboard.press("Enter");

    await page.waitForFunction(() => creatingProfile);

    await page.waitForFunction(
      () => document.querySelectorAll(
        ".ww-keyboard-control"
      ).length === 0
    );

    await page.keyboard.type("KeyboardQA");
    await page.keyboard.press("Enter");

    console.log("Profile state:", await page.evaluate(() => ({
      gameState,
      creatingProfile,
      selectedProfile: selectedProfile?.name
    })));

    await page.waitForFunction(
      () => gameState === "mainMenu",
      null,
      { timeout: 30000 }
    );

    await page.waitForFunction(
      () => document.querySelectorAll(
        ".ww-keyboard-control"
      ).length === 7
    );

    console.log("PASS: Profile created and main menu ready");

    await page.getByRole("button", {
      name: "Settings",
      exact: true
    }).focus();

    await page.keyboard.press("Enter");

    await checkSettings("Main menu");

    await page.keyboard.press("Escape");

    await page.waitForFunction(
      () => !SettingsScreen.isOpen()
    );

    console.log("PASS: Main menu Escape closes settings");

    // Combat settings.
    await page.goto(
      "http://127.0.0.1:8765/dev/combat/combat_testing.html"
      + "?class=bear&boss=corruptedBear"
    );

    await page.waitForSelector("canvas", {
      timeout: 60000
    });

    await page.keyboard.press("Escape");

    await page.waitForFunction(
      () => SettingsScreen.isOpen(),
      null,
      { timeout: 120000 }
    );

    const snapshot = () => page.evaluate(() => ({
      phase: combatPhase,
      playerSanity: player.sanity,
      enemySanity: enemy.sanity,
      playerEnergy: player.energy
    }));

    const before = await snapshot();

    await checkSettings("Combat");

    assert.deepEqual(await snapshot(), before);

    console.log("PASS: Combat state preserved during settings");

    await page.getByRole("button", {
      name: "Back",
      exact: true
    }).focus();

    await page.keyboard.press("Enter");

    await page.waitForFunction(
      () => !SettingsScreen.isOpen()
    );

    console.log("PASS: Keyboard closes combat settings");

    assert.deepEqual(errors, []);

    console.log("PASS: Zero uncaught JavaScript errors");
    console.log("\nALL SETTINGS KEYBOARD CHECKS PASSED");

  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
