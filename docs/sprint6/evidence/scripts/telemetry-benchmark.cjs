"use strict";

const { chromium } = require("playwright");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { performance: perf } = require("node:perf_hooks");
const { aggregate } = require("./telemetry-aggregator.cjs");

const BASELINE =
    "archive/balance-baseline-100-seeds/" +
    "integration-combined-100-seeds-results.json";

const OUTPUT = "telemetry-benchmark-100-seeds";

const baseline = JSON.parse(
    fs.readFileSync(BASELINE, "utf8")
);

assert.equal(baseline.results.length, 11200);
assert.equal(baseline.errors.length, 0);

fs.mkdirSync(OUTPUT, { recursive: false });

const rawPath = OUTPUT + "/encounters.jsonl";

function hash(value) {
    return crypto.createHash("sha256")
        .update(JSON.stringify(value))
        .digest("hex");
}

function identity(row) {
    return JSON.stringify([
        row.classId,
        row.bossId,
        row.minionId ?? null,
        row.corruption ?? null,
        row.seed
    ]);
}

function statistics(values) {
    const sorted = [...values].sort((a, b) => a - b);

    return {
        count: sorted.length,
        average:
            sorted.reduce((a, b) => a + b, 0)
            / sorted.length,
        median: sorted[Math.floor(sorted.length / 2)],
        p95: sorted[Math.ceil(sorted.length * 0.95) - 1],
        min: sorted[0],
        max: sorted[sorted.length - 1]
    };
}

function validate(row, original) {
    const state = row.state;
    const telemetry = state.telemetry;

    assert.ok(telemetry, "Missing telemetry");
    assert.equal(telemetry.schemaVersion, 1);

    const counters = telemetry.counters;
    const get = key => counters[key] ?? 0;

    for (const value of Object.values(counters)) {
        assert.ok(Number.isFinite(value));
    }

    for (const metrics of Object.values(
        telemetry.abilities
    )) {
        for (const value of Object.values(metrics)) {
            assert.ok(Number.isFinite(value));
        }
    }

    assert.ok(
        ["won", "lost"].includes(state.outcome),
        "Incomplete encounter"
    );

    const { telemetry: ignored, ...canonical } = state;

    assert.equal(
        hash(canonical),
        original.hash,
        "Original gameplay hash mismatch"
    );

    assert.equal(state.outcome, original.outcome);
    assert.equal(state.roundsPlayed, original.rounds);
    assert.deepEqual(state.finalState, original.finalState);

    assert.equal(
        state.finalState.total,
        40,
        "Player physical deck conservation"
    );

    assert.equal(
        get("enemy.totalCardsRemaining"),
        40,
        "Enemy physical deck conservation"
    );

    assert.equal(
        get("enemy.handRemaining") +
        get("enemy.drawPileRemaining") +
        get("enemy.discardRemaining"),
        40,
        "Enemy pile conservation"
    );

    const playerEnergyIn =
        get("player.energyGenerated") +
        get("player.deferredEnergyGenerated");

    const playerEnergyOut =
        get("player.energySpent") +
        get("player.energyOvercharged") +
        get("player.energyExpired") +
        state.finalState.energy;

    assert.equal(
        playerEnergyIn,
        playerEnergyOut,
        "Player energy conservation"
    );

    const enemyEnergyIn =
        get("enemy.energyGenerated") +
        get("enemy.beginTurnEnergyGenerated") +
        get("enemy.combatEffectEnergyGenerated") +
        get("enemy.periodicEnergyGenerated") +
        get("enemy.endTurnEnergyGenerated");

    const enemyEnergyOut =
        get("enemy.energySpent") +
        get("enemy.energyExpired") +
        get("enemy.beginTurnEnergyConsumed") +
        get("enemy.energyConsumedByEnergyCards") +
        get("enemy.combatEffectEnergyConsumed") +
        get("enemy.periodicEnergyConsumed") +
        get("enemy.endTurnEnergyRemoved") +
        get("enemy.energyRemaining");

    assert.equal(
        enemyEnergyIn,
        enemyEnergyOut,
        "Enemy energy conservation"
    );

    assert.ok(
        get("enemy.combatCardsPlayed") <=
        get("enemy.turnsStarted"),
        "Enemy combat card limit"
    );

    if (row.bossId === "corruptedWolf") {
        assert.equal(
            get("enemy.wolfNativeSanityDamage") +
            get("enemy.wolfInheritedSanityDamage") -
            get("player.piercingReductionRefund"),
            get("enemy.cardNetDamageDealt"),
            "Wolf damage reconciliation"
        );
    }
}

function namespaceAbilities(row) {
    const telemetry = row.state.telemetry;

    const abilities = Object.fromEntries(
        Object.entries(telemetry.abilities)
            .map(([id, metrics]) => {
                const sharedEnemy =
                    id.startsWith("enemy:") ||
                    id.startsWith("inherited:");

                return [
                    sharedEnemy
                        ? id
                        : "player:" + row.classId + ":" + id,
                    metrics
                ];
            })
    );

    return {
        ...row,
        state: {
            outcome: row.state.outcome,
            roundsPlayed: row.state.roundsPlayed,
            telemetry: {
                ...telemetry,
                abilities
            }
        }
    };
}

(async () => {
    const browser = await chromium.launch({
        headless: true
    });

    const report = {
        expected: 11200,
        completed: 0,
        baselineMatches: 0,
        errors: [],
        failures: [],
        memory: [],
        reproducibility: [],
        outcomes: {
            wins: 0,
            losses: 0,
            incomplete: 0
        }
    };

    const started = perf.now();
    const rows = [];
    const times = [];
    const seen = new Set();
    const firstHashes = [];

    let fd;

    try {
        fd = fs.openSync(rawPath, "wx");

        const page = await browser.newPage();

        page.on("pageerror", error =>
            report.errors.push(error.message)
        );

        const cdp = await page.context()
            .newCDPSession(page);

        await page.goto(
            "http://127.0.0.1:8765/dev/classIntegrationTests.html" +
            "?simulation=fast&reuse=true&telemetry=true"
        );

        await page.evaluate(() => {
            FULL_ENCOUNTER = true;
            ROUND_LIMIT = 50;
        });

        async function encounter(original) {
            const matchup = {
                classId: original.classId,
                bossId: original.bossId,
                minionId: original.minionId ?? null,
                corruption: original.corruption ?? null,
                seed: original.seed
            };

            const start = perf.now();

            const state = await page.evaluate(
                async m => await testMatchup(
                    m.classId,
                    m.bossId,
                    m.seed,
                    m.minionId,
                    m.corruption
                ),
                matchup
            );

            return {
                ...matchup,
                ms: perf.now() - start,
                state
            };
        }

        async function sampleMemory(completed) {
            const heap = await cdp.send(
                "Runtime.getHeapUsage"
            );

            const iframeHeap = await page.evaluate(() => {
                try {
                    const frame = document.querySelector("iframe");
                    const memory =
                        frame?.contentWindow?.performance?.memory;

                    return memory
                        ? memory.usedJSHeapSize / 1048576
                        : null;
                } catch {
                    return null;
                }
            });

            const sample = {
                completed,
                usedMB: heap.usedSize / 1048576,
                totalMB: heap.totalSize / 1048576,
                iframeReportedHeapMB: iframeHeap,
                nodeHeapMB:
                    process.memoryUsage().heapUsed / 1048576
            };

            report.memory.push(sample);

            return sample;
        }

        console.log("Matchups: 112");
        console.log("Seeds per matchup: 100");
        console.log("Total encounters: 11200");
        console.log("Telemetry: ENABLED");
        console.log("Baseline comparison: ENABLED");

        for (const original of baseline.results) {
            const row = await encounter(original);

            const key = identity(row);

            assert.ok(!seen.has(key), "Duplicate encounter");
            seen.add(key);

            fs.writeSync(
                fd,
                JSON.stringify(row) + "\n"
            );

            try {
                validate(row, original);
                report.baselineMatches++;
            } catch (error) {
                report.failures.push({
                    identity: key,
                    message: error.message.slice(0, 500)
                });

                throw error;
            }

            if (report.completed < 112) {
                firstHashes.push(hash(row.state));
            }

            rows.push(namespaceAbilities(row));
            times.push(row.ms);

            report.completed++;

            if (row.state.outcome === "won") {
                report.outcomes.wins++;
            } else if (row.state.outcome === "lost") {
                report.outcomes.losses++;
            } else {
                report.outcomes.incomplete++;
            }

            if (
                report.completed === 1 ||
                report.completed % 100 === 0 ||
                report.completed === 11200
            ) {
                const memory = await sampleMemory(
                    report.completed
                );

                fs.fsyncSync(fd);

                if (
                    report.completed === 1 ||
                    report.completed % 500 === 0 ||
                    report.completed === 11200
                ) {
                    console.log(
                        report.completed + "/11200",
                        "| Wins:", report.outcomes.wins,
                        "| Heap:", memory.usedMB.toFixed(2), "MB",
                        "| Elapsed:",
                        ((perf.now() - started) / 1000)
                            .toFixed(1) + "s"
                    );
                }
            }

            assert.equal(
                report.errors.length,
                0,
                "Browser error detected"
            );
        }

        report.benchmarkSeconds =
            (perf.now() - started) / 1000;

        console.log("\nRepeating original 112 matchups...");

        for (let i = 0; i < 112; i++) {
            const original = baseline.results[i];
            const repeated = await encounter(original);

            validate(repeated, original);

            const identical =
                hash(repeated.state) === firstHashes[i];

            report.reproducibility.push({
                identity: identity(repeated),
                identical
            });

            assert.ok(
                identical,
                "Telemetry reproducibility mismatch"
            );
        }

        assert.equal(report.completed, 11200);
        assert.equal(report.baselineMatches, 11200);
        assert.equal(report.failures.length, 0);
        assert.equal(report.errors.length, 0);
        assert.equal(report.outcomes.wins, 10174);
        assert.equal(report.outcomes.losses, 1026);
        assert.equal(report.outcomes.incomplete, 0);
        assert.equal(report.reproducibility.length, 112);

        console.log("\nAggregating telemetry...");

        const result = aggregate(rows);
        const groups = result.groups;

        assert.equal(result.encounters, 11200);
        assert.equal(groups["type:boss"].encounters, 2800);
        assert.equal(groups["type:minion"].encounters, 8400);

        for (const level of [0.25, 0.5, 0.75]) {
            assert.equal(
                groups["corruption:" + level].encounters,
                2800
            );
        }

        const matchups = Object.keys(groups)
            .filter(key => key.startsWith("matchup:"));

        assert.equal(matchups.length, 112);

        for (const key of matchups) {
            assert.equal(groups[key].encounters, 100);
        }

        fs.writeFileSync(
            OUTPUT + "/aggregation.json",
            JSON.stringify(result, null, 2)
        );

        report.performance = statistics(times.slice(1));

        report.aggregation = {
            groups: Object.keys(groups).length,
            counters:
                Object.keys(groups.overall.counters).length,
            abilities:
                Object.keys(groups.overall.abilities).length
        };

        console.log("\n========== CLASS BOSS PERFORMANCE ==========");

        console.table(
            ["bear", "owl", "bunny", "wolf"].map(id => {
                const group = groups["classType:" + id + ":boss"];

                return {
                    Class: id,
                    Encounters: group.encounters,
                    Wins: group.wins,
                    Losses: group.losses,
                    WinRate: (group.winRate * 100).toFixed(2) + "%",
                    AverageRounds: group.averageRounds.toFixed(2)
                };
            })
        );

        console.log("\n========== CORRUPTION PERFORMANCE ==========");

        console.table(
            [0.25, 0.5, 0.75].map(level => {
                const group = groups["corruption:" + level];

                return {
                    Corruption: level * 100 + "%",
                    Encounters: group.encounters,
                    Wins: group.wins,
                    Losses: group.losses,
                    WinRate: (group.winRate * 100).toFixed(2) + "%",
                    AverageRounds: group.averageRounds.toFixed(2)
                };
            })
        );

        report.passed = true;

    } catch (error) {
        report.passed = false;
        report.errors.push(error.message);
        console.error("BENCHMARK STOPPED:", error.message);
        process.exitCode = 1;

    } finally {
        if (fd !== undefined) {
            fs.fsyncSync(fd);
            fs.closeSync(fd);
        }

        await browser.close();

        report.totalSeconds =
            (perf.now() - started) / 1000;

        fs.writeFileSync(
            OUTPUT + "/summary.json",
            JSON.stringify(report, null, 2)
        );

        console.log("\n========== FINAL VALIDATION ==========");

        console.table({
            Completed: report.completed,
            BaselineMatches: report.baselineMatches,
            Wins: report.outcomes.wins,
            Losses: report.outcomes.losses,
            Incomplete: report.outcomes.incomplete,
            Reproducibility: report.reproducibility
                .filter(row => row.identical).length,
            Failures: report.failures.length,
            Errors: report.errors.length,
            BenchmarkSeconds: report.benchmarkSeconds,
            TotalSeconds: report.totalSeconds
        });

        if (report.performance) {
            console.log("\n========== PERFORMANCE ==========");
            console.table(report.performance);
        }

        if (report.memory.length) {
            console.log("\n========== MEMORY ==========");

            console.table({
                InitialHeapMB: report.memory[0].usedMB,
                FinalHeapMB: report.memory.at(-1).usedMB,
                PeakHeapMB: Math.max(
                    ...report.memory.map(m => m.usedMB)
                ),
                FinalNodeHeapMB:
                    report.memory.at(-1).nodeHeapMB,
                Samples: report.memory.length
            });
        }

        if (report.aggregation) {
            console.log("\n========== AGGREGATION ==========");
            console.table(report.aggregation);
        }

        if (report.passed) {
            console.log("PASS: 11200/11200 baseline equivalence");
            console.log("PASS: Energy conservation");
            console.log("PASS: Physical deck conservation");
            console.log("PASS: Wolf damage reconciliation");
            console.log("PASS: 112/112 reproducibility");
            console.log("PASS: All matchup groups");
            console.log("PASS: Full telemetry benchmark");
        }

        console.log("Results directory:", OUTPUT);
    }
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
