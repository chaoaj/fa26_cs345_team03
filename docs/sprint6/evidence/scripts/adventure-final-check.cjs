const { chromium } = require("playwright");
const fs = require("node:fs");

(async () => {
    const browser = await chromium.launch({
        headless: true
    });

    try {
        const page = await browser.newPage();
        const errors = [];
        const consoleErrors = [];
        const failedRequests = [];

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

        await page.goto(
            "http://127.0.0.1:8765/dev/adventureTests.html"
        );

        await page.waitForFunction(
            () => document.body.dataset.done === "true",
            null,
            { timeout: 60000 }
        );

        const result = await page.evaluate(() => ({
            summary: document.getElementById("summary").textContent,
            details: document.getElementById("results").innerText
        }));

        Object.assign(result, {
            errors,
            consoleErrors,
            failedRequests
        });

        fs.writeFileSync(
            "adventure-final-check-results.json",
            JSON.stringify(result, null, 2)
        );

        console.log(result.details);
        console.log("\n========== FINAL ADVENTURE RESULTS ==========");
        console.log(result.summary);
        console.log("JavaScript errors:", errors.length);
        console.log("Console errors:", consoleErrors.length);
        console.log("Failed requests:", failedRequests.length);

        if (!result.summary.startsWith("PASS:") || errors.length) {
            process.exitCode = 1;
        }
    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
