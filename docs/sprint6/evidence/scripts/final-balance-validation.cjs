const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const selections = JSON.parse(fs.readFileSync(
    "class-modifier-calibration-results/selected.json",
    "utf8"
));

const MINIONS = {
    corruptedBear: "hollowclaw",
    corruptedOwl: "duskwatch",
    corruptedDeer: "witheredFawn",
    corruptedRabbit: "shadowfoot",
    corruptedSpikyBeast: "thornback",
    corruptedBird: "blightedSongbird",
    corruptedWolf: "duskfang"
};

const ROUTES = [
    "reference",
    "twoMinions",
    "mixed",
    "twoEvents"
];

const SEEDS = 100;
const OUTPUT = "final-balance-validation-results";

(async () => {
    fs.mkdirSync(OUTPUT);

    const browser = await chromium.launch({
        headless: true
    });

    const started = Date.now();
    const errors = [];
    const summary = [];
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

        for (const [index, config] of selections.entries()) {

            for (const route of ROUTES) {

                const rows = await page.evaluate(
                    async ({
                        config, index, route, seeds, minion
                    }) => {

                        const rows = [];

                        function rng(seed) {
                            let state = seed >>> 0;

                            return () => {
                                state = (
                                    Math.imul(1664525, state) +
                                    1013904223
                                ) >>> 0;

                                return state / 4294967296;
                            };
                        }

                        const attributes = [
                            "maximumSanity",
                            "outgoingDamage",
                            "healingEffectiveness",
                            "armorGeneration"
                        ];

                        for (let i = 0; i < seeds; i++) {

                            const seed =
                                2100000 + index * 10000 + i;

                            const random = rng(seed + 7000000);

                            const effects = [];
                            const preparation = [];

                            let reduction = 0;
                            let failure = null;
                            let combatCount = 0;

                            const steps =
                                route === "twoMinions"
                                    ? ["minion", "minion"]
                                : route === "mixed"
                                    ? (
                                        i % 2 === 0
                                            ? ["minion", "event"]
                                            : ["event", "minion"]
                                    )
                                : route === "twoEvents"
                                    ? ["event", "event"]
                                    : [];

                            if (route === "reference") {
                                reduction = 35;
                            }

                            for (const [stepIndex, step]
                                of steps.entries()) {

                                if (step === "event") {

                                    const dangerous =
                                        random() >= 0.5;

                                    const attribute = attributes[
                                        Math.floor(
                                            random() *
                                            attributes.length
                                        )
                                    ];

                                    const roll = random();

                                    if (dangerous && roll >= 0.95) {
                                        failure = "fatalEvent";

                                        preparation.push({
                                            step,
                                            outcome: "defeat"
                                        });

                                        break;
                                    }

                                    const percentage =
                                        roll < 0.6
                                            ? (dangerous ? 200 : 100)
                                            : -25;

                                    const effect = {
                                        attribute,
                                        percentage,
                                        source:
                                            "Preparation " +
                                            (stepIndex + 1)
                                    };

                                    effects.push(effect);

                                    preparation.push({
                                        step,
                                        dangerous,
                                        ...effect
                                    });

                                    reduction += 25;

                                } else {

                                    const corruption =
                                        [0.25, 0.5, 0.75][
                                            Math.floor(random() * 3)
                                        ];

                                    const state = await testMatchup(
                                        config.classId,
                                        config.bossId,
                                        seed + 3000000 +
                                            stepIndex * 1000000,
                                        minion,
                                        corruption,
                                        "original",
                                        "experienced",
                                        null,
                                        {
                                            playerEffects: effects
                                        }
                                    );

                                    combatCount++;

                                    preparation.push({
                                        step,
                                        corruption,
                                        outcome: state.outcome
                                    });

                                    if (state.outcome !== "won") {
                                        failure =
                                            state.outcome === "lost"
                                                ? "minionDefeat"
                                                : "incomplete";

                                        break;
                                    }

                                    reduction += 10;
                                }
                            }

                            const reachedBoss = failure === null;

                            let bossOutcome = null;
                            let bossSanity = null;
                            let rounds = null;

                            if (reachedBoss) {

                                const bossEffects = [
                                    ...effects
                                ];

                                if (config.percentage !== 0) {
                                    bossEffects.push({
                                        attribute: config.attribute,
                                        percentage: config.percentage,
                                        source: "Class balance"
                                    });
                                }

                                bossSanity = Math.round(
                                    config.baseSanity *
                                    (100 - reduction) / 100
                                );

                                const state = await testMatchup(
                                    config.classId,
                                    config.bossId,
                                    seed,
                                    null,
                                    null,
                                    "original",
                                    "experienced",
                                    bossSanity,
                                    {
                                        bossDamageScale:
                                            config.bossDamageScale,
                                        playerEffects: bossEffects
                                    }
                                );

                                combatCount++;

                                bossOutcome = state.outcome;
                                rounds = state.roundsPlayed;

                                if (!["won", "lost"].includes(
                                    bossOutcome
                                )) {
                                    failure = "incomplete";
                                }
                            }

                            rows.push({
                                classId: config.classId,
                                bossId: config.bossId,
                                seed,
                                route,
                                preparation,
                                effects,
                                reduction,
                                reachedBoss,
                                bossSanity,
                                bossOutcome,
                                rounds,
                                failure,
                                combatCount
                            });
                        }

                        return rows;
                    },
                    {
                        config,
                        index,
                        route,
                        seeds: SEEDS,
                        minion: MINIONS[config.bossId]
                    }
                );

                assert.equal(rows.length, SEEDS);

                const reached = rows.filter(
                    r => r.reachedBoss
                ).length;

                const wins = rows.filter(
                    r => r.bossOutcome === "won"
                ).length;

                const incomplete = rows.filter(
                    r => r.failure === "incomplete"
                ).length;

                const conditionalRate = reached
                    ? Number(
                        (100 * wins / reached).toFixed(2)
                    )
                    : null;

                const result = {
                    Boss: config.bossId,
                    Class: config.classId,
                    Route: route,
                    Target: config.target,
                    Reached: reached,
                    Wins: wins,
                    BossWinRate: conditionalRate,
                    AdventureWinRate: 100 * wins / SEEDS,
                    FatalEvents: rows.filter(
                        r => r.failure === "fatalEvent"
                    ).length,
                    MinionDefeats: rows.filter(
                        r => r.failure === "minionDefeat"
                    ).length,
                    Incomplete: incomplete,
                    CombatExecutions: rows.reduce(
                        (sum, r) => sum + r.combatCount, 0
                    )
                };

                summary.push(result);
                completed += rows.length;

                fs.appendFileSync(
                    OUTPUT + "/encounters.jsonl",
                    rows.map(r => JSON.stringify(r))
                        .join("\n") + "\n"
                );

                fs.writeFileSync(
                    OUTPUT + "/summary.json",
                    JSON.stringify(summary, null, 2)
                );

                console.log(
                    `${completed}/11200 | ` +
                    `${config.bossId} | ${config.classId} | ` +
                    `${route} | ` +
                    `Boss: ${conditionalRate}% | ` +
                    `Adventure: ${result.AdventureWinRate}%`
                );
            }
        }

        const reference = summary.filter(
            r => r.Route === "reference"
        );

        console.log("\n========== INDEPENDENT VALIDATION ==========");

        console.table(reference);

        console.log(
            "Reference matchups within target:",
            reference.filter(r =>
                r.Incomplete === 0 &&
                r.BossWinRate !== null &&
                Math.abs(r.BossWinRate - r.Target) <= 5
            ).length,
            "/ 28"
        );

        console.log("\n========== ROUTE RESULTS ==========");

        console.table(ROUTES.map(route => {

            const group = summary.filter(
                r => r.Route === route
            );

            const reached = group.reduce(
                (sum, r) => sum + r.Reached, 0
            );

            const wins = group.reduce(
                (sum, r) => sum + r.Wins, 0
            );

            return {
                Route: route,
                Attempts: group.length * SEEDS,
                ReachedBoss: reached,
                Wins: wins,
                BossWinRate: reached
                    ? (100 * wins / reached).toFixed(2)
                    : null,
                AdventureWinRate: (
                    100 * wins / (group.length * SEEDS)
                ).toFixed(2)
            };
        }));

        console.log("\n========== FINAL RESULTS ==========");

        console.log("Attempts:", completed);

        console.log(
            "Combat executions:",
            summary.reduce(
                (sum, r) => sum + r.CombatExecutions, 0
            )
        );

        console.log(
            "Incomplete:",
            summary.reduce(
                (sum, r) => sum + r.Incomplete, 0
            )
        );

        console.log("Browser errors:", errors.length);

        console.log(
            "Seconds:",
            ((Date.now() - started) / 1000).toFixed(2)
        );

        assert.equal(completed, 11200);
        assert.equal(errors.length, 0);

        assert.equal(
            summary.reduce(
                (sum, r) => sum + r.Incomplete, 0
            ),
            0
        );

        console.log("PASS: Independent balance validation");

    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
