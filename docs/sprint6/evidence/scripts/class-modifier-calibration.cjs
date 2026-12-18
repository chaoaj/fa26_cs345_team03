const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const CLASSES = ["bear", "owl", "bunny", "wolf"];

const BOSSES = [
    { id: "corruptedBear", base: 650, scale: 1, target: 85 },
    { id: "corruptedOwl", base: 700, scale: 1, target: 85 },
    { id: "corruptedDeer", base: 400, scale: 1, target: 85 },
    { id: "corruptedRabbit", base: 350, scale: 1, target: 85 },
    { id: "corruptedSpikyBeast", base: 2000, scale: 1.75, target: 60 },
    { id: "corruptedBird", base: 1000, scale: 1.5, target: 60 },
    { id: "corruptedWolf", base: 1300, scale: 1, target: 35 }
];

const SEEDS = 25;
const OUTPUT = "class-modifier-calibration-results";

(async () => {
    fs.mkdirSync(OUTPUT);

    const browser = await chromium.launch({
        headless: true
    });

    const started = Date.now();
    const errors = [];
    const results = [];
    const selected = [];
    let completed = 0;

    try {
        const page = await browser.newPage();

        page.on("pageerror", e => errors.push(e.message));

        await page.goto(
            "http://127.0.0.1:8765/dev/classIntegrationTests.html" +
            "?simulation=fast&reuse=true&telemetry=true"
        );

        await page.waitForFunction(
            () => typeof testMatchup === "function"
        );

        await page.evaluate(() => {
            FULL_ENCOUNTER = true;
            ROUND_LIMIT = 150;
        });

        for (const [bossIndex, boss] of BOSSES.entries()) {

            const sanity = Math.round(boss.base * 0.65);

            console.log(
                "\n========== " + boss.id + " =========="
            );

            const bossSelections = [];

            for (const [classIndex, classId]
                of CLASSES.entries()) {

                const candidates = [];

                async function test(attribute, percentage) {

                    const effects = percentage === 0
                        ? []
                        : [{
                            attribute,
                            percentage,
                            source: "Calibration"
                        }];

                    const rows = await page.evaluate(
                        async ({
                            classId, boss, sanity,
                            effects, bossIndex,
                            classIndex, seeds
                        }) => {

                            const rows = [];

                            for (let i = 0; i < seeds; i++) {

                                const seed =
                                    1100000 +
                                    bossIndex * 10000 +
                                    classIndex * 1000 + i;

                                const state = await testMatchup(
                                    classId,
                                    boss.id,
                                    seed,
                                    null,
                                    null,
                                    "original",
                                    "experienced",
                                    sanity,
                                    {
                                        bossDamageScale: boss.scale,
                                        playerEffects: effects
                                    }
                                );

                                rows.push({
                                    classId,
                                    bossId: boss.id,
                                    seed,
                                    sanity,
                                    damageScale: boss.scale,
                                    effects,
                                    outcome: state.outcome,
                                    rounds: state.roundsPlayed,
                                    finalState: state.finalState
                                });
                            }

                            return rows;
                        },
                        {
                            classId, boss, sanity,
                            effects, bossIndex,
                            classIndex, seeds: SEEDS
                        }
                    );

                    assert.equal(rows.length, SEEDS);

                    const wins = rows.filter(
                        r => r.outcome === "won"
                    ).length;

                    const incomplete = rows.filter(
                        r => !["won", "lost"].includes(r.outcome)
                    ).length;

                    const rate = wins * 100 / SEEDS;

                    const result = {
                        bossId: boss.id,
                        classId,
                        baseSanity: boss.base,
                        sanity,
                        bossDamageScale: boss.scale,
                        target: boss.target,
                        attribute,
                        percentage,
                        wins,
                        rate,
                        incomplete,
                        distance: Math.abs(rate - boss.target),
                        averageRounds: Number(
                            (
                                rows.reduce(
                                    (sum, r) => sum + r.rounds, 0
                                ) / SEEDS
                            ).toFixed(2)
                        )
                    };

                    candidates.push(result);
                    results.push(result);
                    completed += rows.length;

                    fs.appendFileSync(
                        OUTPUT + "/encounters.jsonl",
                        rows.map(r => JSON.stringify(r))
                            .join("\n") + "\n"
                    );

                    return result;
                }

                const baseline = await test(
                    "none", 0
                );

                if (baseline.distance > 5 ||
                    baseline.incomplete > 0) {

                    const percentages =
                        baseline.rate < boss.target
                        ? [10, 25, 50, 75, 100, 150, 200]
                        : [-10, -20, -30, -40, -50, -60, -75];

                    for (const attribute of [
                        "outgoingDamage",
                        "maximumSanity"
                    ]) {

                        for (const percentage of percentages) {

                            await test(
                                attribute, percentage
                            );
                        }
                    }
                }

                const ranked = candidates
                    .filter(r => r.incomplete === 0)
                    .sort((a, b) => {

                        const aInRange = a.distance <= 5;
                        const bInRange = b.distance <= 5;

                        if (aInRange !== bInRange) {
                            return aInRange ? -1 : 1;
                        }

                        if (aInRange && bInRange) {
                            return (
                                Math.abs(a.percentage) -
                                Math.abs(b.percentage)
                            ) || a.distance - b.distance;
                        }

                        return a.distance - b.distance ||
                            Math.abs(a.percentage) -
                            Math.abs(b.percentage);
                    });

                const best = ranked[0];

                if (!best) {
                    throw new Error(
                        "No complete candidate for " +
                        classId + " vs " + boss.id
                    );
                }

                const selection = {
                    ...best,
                    baselineRate: baseline.rate,
                    withinTarget: best.distance <= 5
                };

                selected.push(selection);
                bossSelections.push(selection);

                console.log(
                    `${classId} | ` +
                    `Baseline: ${baseline.rate}% | ` +
                    `${best.attribute}: ${best.percentage}% | ` +
                    `Selected: ${best.rate}% | ` +
                    `Target: ${boss.target}% | ` +
                    `Total encounters: ${completed}`
                );

                fs.writeFileSync(
                    OUTPUT + "/all-candidates.json",
                    JSON.stringify(results, null, 2)
                );

                fs.writeFileSync(
                    OUTPUT + "/selected.json",
                    JSON.stringify(selected, null, 2)
                );
            }

            console.table(bossSelections.map(r => ({
                Class: r.classId,
                Baseline: r.baselineRate,
                Attribute: r.attribute,
                Modifier: r.percentage,
                Selected: r.rate,
                Target: r.target,
                InRange: r.withinTarget
            })));
        }

        assert.equal(selected.length, 28);
        assert.equal(errors.length, 0);

        console.log("\n========== FINAL SELECTION ==========");

        console.table(selected.map(r => ({
            Boss: r.bossId,
            Class: r.classId,
            Baseline: r.baselineRate,
            Attribute: r.attribute,
            Modifier: r.percentage,
            Selected: r.rate,
            Target: r.target,
            InRange: r.withinTarget
        })));

        console.log("Encounters:", completed);
        console.log("Candidates:", results.length);

        console.log(
            "Matchups within target:",
            selected.filter(r => r.withinTarget).length,
            "/ 28"
        );

        console.log(
            "Incomplete encounters:",
            results.reduce(
                (sum, r) => sum + r.incomplete, 0
            )
        );

        console.log("Browser errors:", errors.length);

        console.log(
            "Seconds:",
            ((Date.now() - started) / 1000).toFixed(2)
        );

        console.log(
            "PASS: Class modifier calibration completed"
        );

    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
