const { chromium } = require("playwright");
const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const path = require("node:path");

const BASE = "http://127.0.0.1:8765/dev/";
const TIMEOUT = 900000;

const repo = path.join(
    process.env.HOME,
    "Desktop/git-hub/fa26_cs345_team03"
);

const suites = [
    ["Achievements", "achievementTests.html", "summary"],
    ["Adventure", "adventureTests.html", "done"],
    ["Boss AI", "bossAITests.html", "summary"],
    ["Card Damage", "cardDamageTests.html", "results"],
    ["Combat Interface", "combatInterfaceTests.html", "done"],
    ["Combat Lifecycle", "combatLifecycleTests.html", "done"],
    ["Settings Regression", "settingsRegressionTests.html", "done"],
    ["Class Integration", "classIntegrationTests.html", "integration"]
];

async function runSuite(browser, suite) {
    const [name, file, mode] = suite;
    const context = await browser.newContext();
    const page = await context.newPage();

    const errors = [];
    const consoleErrors = [];
    const failedRequests = [];
    const started = Date.now();

    page.on("pageerror", error => {
        errors.push(error.message);
    });

    page.on("console", message => {
        if (message.type() === "error") {
            consoleErrors.push(message.text());
        }
    });

    page.on("requestfailed", request => {
        failedRequests.push({
            url: request.url(),
            error: request.failure()?.errorText
        });
    });

    console.log(`\n========== ${name} ==========`);

    let status = "BLOCKED";
    let summary = "";
    let details = "";
    let integrationResults = null;

    try {
        const response = await page.goto(BASE + file, {
            waitUntil: "domcontentloaded",
            timeout: 30000
        });

        if (!response || !response.ok()) {
            throw new Error("Test page failed to load");
        }

        if (mode === "integration") {
            await page.selectOption("#classFilter", "all");
            await page.selectOption("#bossFilter", "all");
            await page.selectOption("#testMode", "smoke");
            await page.selectOption("#seedCount", "1");

            await page.click("#run");

            await page.waitForFunction(() =>
                document.getElementById("current")
                    ?.textContent.trim() === "Testing complete",
                null,
                { timeout: TIMEOUT }
            );

            integrationResults = await page.evaluate(
                () => JSON.parse(JSON.stringify(results))
            );

        } else if (mode === "done") {
            await page.waitForFunction(() =>
                document.body.dataset.done === "true",
                null,
                { timeout: TIMEOUT }
            );

        } else {
            await page.waitForFunction(mode => {
                const text = document.getElementById(mode)
                    ?.textContent.trim() || "";

                return /^(PASS|FAIL):/.test(text) ||
                    /^\d+\s*\/\s*\d+\s+tests passed$/.test(text);
            }, mode, { timeout: TIMEOUT });
        }

        summary = await page.locator("#summary").count()
            ? await page.locator("#summary").innerText()
            : await page.locator("#results").innerText();

        details = await page.locator("#results").count()
            ? await page.locator("#results").innerText()
            : "";

        const ratio = summary.match(
            /(\d+)\s*\/\s*(\d+)\s+tests passed/
        );

        const integration = summary.match(
            /(\d+)\s+passed\s*\|\s*(\d+)\s+failed\s*\|\s*(\d+)\s+total/
        );

        const failed =
            /^FAIL:/m.test(summary) ||
            /^\s*FAIL\b/m.test(details) ||
            (ratio && Number(ratio[1]) !== Number(ratio[2])) ||
            (integration && Number(integration[2]) > 0);

        const confirmedPass =
            /^PASS:/.test(summary) ||
            (ratio && Number(ratio[1]) === Number(ratio[2])
                && Number(ratio[2]) > 0) ||
            (integration && Number(integration[1]) === 28
                && Number(integration[2]) === 0
                && Number(integration[3]) === 28);

        status = failed || errors.length
            ? "FAIL"
            : confirmedPass ? "PASS" : "BLOCKED";

    } catch (error) {
        summary = error.message;
        status = "BLOCKED";
    } finally {
        await context.close();
    }

    const result = {
        name,
        file,
        status,
        summary,
        durationSeconds: (Date.now() - started) / 1000,
        errors,
        consoleErrors,
        failedRequests,
        details,
        integrationResults
    };

    console.log(`Status: ${status}`);
    console.log(`Summary: ${summary}`);
    console.log(`Duration: ${result.durationSeconds}s`);
    console.log(`JavaScript errors: ${errors.length}`);
    console.log(`Console errors: ${consoleErrors.length}`);
    console.log(`Failed requests: ${failedRequests.length}`);

    if (status !== "PASS") {
        console.log(details);
        console.log(errors);
    }

    return result;
}

(async () => {
    const browser = await chromium.launch({
        headless: true
    });

    const report = {
        timestamp: new Date().toISOString(),
        commit: execFileSync(
            "git", ["rev-parse", "HEAD"],
            { cwd: repo, encoding: "utf8" }
        ).trim(),
        browser: browser.version(),
        suites: []
    };

    try {
        for (const suite of suites) {
            report.suites.push(
                await runSuite(browser, suite)
            );

            fs.writeFileSync(
                "regression-results.json",
                JSON.stringify(report, null, 2)
            );
        }
    } finally {
        await browser.close();
    }

    console.log("\n========== FINAL RESULTS ==========");

    console.table(report.suites.map(s => ({
        Suite: s.name,
        Status: s.status,
        Summary: s.summary,
        Seconds: s.durationSeconds
    })));

    for (const status of ["PASS", "FAIL", "BLOCKED"]) {
        console.log(
            `${status}: ` +
            report.suites.filter(s => s.status === status).length
        );
    }

    console.log("\nSaved: regression-results.json");

    process.exitCode = report.suites.every(
        s => s.status === "PASS"
    ) ? 0 : 1;

})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
