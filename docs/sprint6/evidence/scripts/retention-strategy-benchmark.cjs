"use strict";

const { chromium } = require("playwright");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const readline = require("node:readline");
const crypto = require("node:crypto");
const { performance: perf } = require("node:perf_hooks");

const source =
    "telemetry-benchmark-100-seeds/encounters.jsonl";

const output = "retention-strategy-benchmark-100-seeds";

const versions = {
    Baseline: "pre-complementary-retention",
    RetentionV1: "validated-complementary-retention-v1",
    RetentionV2: "validated-complementary-retention-v2"
};

const url =
    "http://127.0.0.1:8765/dev/classIntegrationTests.html" +
    "?simulation=fast&reuse=true&telemetry=true";

const names = Object.keys(versions);

const identity = r => JSON.stringify([
    r.classId,
    r.bossId,
    r.minionId ?? null,
    r.corruption ?? null,
    r.seed
]);

const hash = value =>
    crypto.createHash("sha256")
        .update(JSON.stringify(value))
        .digest("hex");

const ratio = (a, b) =>
    b ? Number((a / b).toFixed(2)) : null;

function createGroup() {
    return {
        encounters: 0,
        wins: 0,
        losses: 0,
        incomplete: 0,
        rounds: 0,
        winningSanity: 0,
        remainingEnemySanity: 0,
        discardDecisions: 0,
        emptyHands: 0,
        nonemptyDecisions: 0,
        fullDiscards: 0,
        cardsAvailable: 0,
        cardsRetained: 0,
        retainedEnergy: 0,
        retentionHistogram: [0, 0, 0, 0, 0, 0],
        counters: {},
        abilities: {}
    };
}

function addMetrics(target, source) {
    for (const [k, v] of Object.entries(source)) {
        assert.ok(Number.isFinite(v), k);
        target[k] = (target[k] ?? 0) + v;
    }
}

function update(group, state) {
    group.encounters++;
    group.rounds += state.roundsPlayed;

    for (const round of state.rounds) {
        const d = round.discardDecision;

        if (!d) continue;

        const kept = d.retained.length;
        const available = kept + d.discarded.length;

        assert.ok(kept <= 5);
        assert.ok(available <= 7);

        group.discardDecisions++;

        if (!available) {
            group.emptyHands++;
            continue;
        }

        group.nonemptyDecisions++;
        group.cardsAvailable += available;
        group.cardsRetained += kept;
        group.retainedEnergy += d.retainedEnergy ?? 0;
        group.retentionHistogram[kept]++;

        if (!kept) group.fullDiscards++;
    }

    if (state.outcome === "won") {
        group.wins++;
        group.winningSanity +=
            state.finalState.playerSanity;
    } else if (state.outcome === "lost") {
        group.losses++;
        group.remainingEnemySanity +=
            state.finalState.enemySanity;
    } else {
        group.incomplete++;
    }

    addMetrics(
        group.counters,
        state.telemetry.counters
    );

    for (const [id, metrics] of Object.entries(
        state.telemetry.abilities
    )) {
        group.abilities[id] ??= {};

        addMetrics(group.abilities[id], metrics);
    }
}


function summarize(group) {
    const get = k => group.counters[k] ?? 0;

    const directDamage =
        get("enemy.resolvedCardSanityDamage");

    const bleedDamage =
        get("enemy.bleedSanityDamage");

    const poisonDamage =
        get("enemy.poisonSanityDamage");

    const damage =
        directDamage + bleedDamage + poisonDamage;

    const energySpent =
        get("player.energySpent") +
        get("player.energyOvercharged");

    const energyGenerated =
        get("player.energyGenerated") +
        get("player.deferredEnergyGenerated");

    const expected =
        get("player.packmatesExpected");

    const actual =
        get("player.packmatesResolved");

    const guaranteed =
        get("player.packmatesGuaranteed");

    const resolutionEvents =
        get("player.packmateResolutionEvents");

    const zeroEvents =
        get("player.packmateZeroCopyEvents");

    const copyDamage =
        get("player.packmateDamageAttempted");

    const uses = id =>
        group.abilities[`player:wolf:${id}`]?.uses ??
        group.abilities[id]?.uses ?? 0;

    return {
        Encounters: group.encounters,
        Wins: group.wins,
        Losses: group.losses,
        Incomplete: group.incomplete,

        WinRate: ratio(
            group.wins * 100,
            group.encounters
        ),

        AvgRounds: ratio(
            group.rounds,
            group.encounters
        ),

        WinningSanity: ratio(
            group.winningSanity,
            group.wins
        ),

        EnemySanityOnLoss: ratio(
            group.remainingEnemySanity,
            group.losses
        ),

        Damage: damage,
        DirectDamage: directDamage,
        BleedDamage: bleedDamage,
        PoisonDamage: poisonDamage,

        NonemptyDecisions: group.nonemptyDecisions,

        EmptyHands: group.emptyHands,

        FullDiscardPct: ratio(
            group.fullDiscards * 100,
            group.nonemptyDecisions
        ),

        RetentionPct: ratio(
            group.cardsRetained * 100,
            group.cardsAvailable
        ),

        AvgRetained: ratio(
            group.cardsRetained,
            group.nonemptyDecisions
        ),

        AvgRetainedEnergy: ratio(
            group.retainedEnergy,
            group.nonemptyDecisions
        ),

        RetentionHistogram: group.retentionHistogram,

        Healing: get("player.healingReceived"),

        ArmorGenerated: get("player.armorGenerated"),

        InsightGenerated: get("player.insightGenerated"),

        InsightConsumed: get("player.insightConsumed"),

        DamagePerRound: ratio(
            damage,
            group.rounds
        ),

        DamagePerEnergy: ratio(
            damage,
            energySpent
        ),

        BleedDamagePerRound: ratio(
            bleedDamage,
            group.rounds
        ),

        PackFormation: uses("packFormation"),
        RallyingHowl: uses("rallyingHowl"),

        SetupCards:
            uses("packFormation") +
            uses("rallyingHowl") +
            uses("alphasCommand") +
            uses("callOfTheWild"),

        ChanceGenerated:
            get("player.packmateChanceGenerated"),

        ExpectedCopies: expected,
        ActualCopies: actual,
        GuaranteedCopies: guaranteed,

        RandomCopies:
            get("player.packmatesRandom"),

        CopyVariance: actual - expected,

        CopiesPerRound: ratio(
            actual,
            group.rounds
        ),

        CopiesPerEncounter: ratio(
            actual,
            group.encounters
        ),

        GuaranteedCopyPct: ratio(
            guaranteed * 100,
            actual
        ),

        ResolutionEvents: resolutionEvents,
        ZeroCopyEvents: zeroEvents,

        ZeroCopyEventPct: ratio(
            zeroEvents * 100,
            resolutionEvents
        ),

        CopyDamageAttempted: copyDamage,

        CopyHelperSanityDamage:
            get("player.packmateHelperSanityDamage"),

        CopyArmorAbsorbed:
            get("player.packmateArmorAbsorbed"),

        PackmateBonusGenerated:
            get("player.packmateDamageGenerated"),

        PackmateBonusApplied:
            get("player.packmateFlatBonusApplied"),

        BleedCopies:
            get("player.packmateBleedCopies"),

        ReplicatedBleed:
            get("player.packmateBleedApplied"),

        HealingCopies:
            get("player.packmateHealingCopies"),

        ReplicatedHealing:
            get("player.packmateHealingReceived"),

        HealingPerEncounter: ratio(
            get("player.healingReceived"),
            group.encounters
        ),

        OverhealingPerEncounter: ratio(
            get("player.overhealing"),
            group.encounters
        ),

        FlightDamagePrevented:
            get("enemy.flightDamagePrevented"),

        FlightAttacks:
            get("enemy.flightAttacksAvoided"),

        EnergyGenerated: energyGenerated,
        EnergySpent: energySpent,

        EnergyExpired:
            get("player.energyExpired"),

        ExpiredEnergyPct: ratio(
            get("player.energyExpired") * 100,
            energyGenerated
        ),

        EnergyOverflow:
            get("player.energyOverflow"),

        CombatCards:
            get("player.combatCardsResolved"),

        CombatCardsPerRound: ratio(
            get("player.combatCardsResolved"),
            group.rounds
        )
    };
}

function validate(state) {
    assert.equal(state.total, 40);
    assert.equal(state.combat, 20);
    assert.equal(state.energy, 20);
    assert.equal(state.starterMatches, true);
    assert.equal(state.finalState.total, 40);
    assert.ok(!state.deckError);
    assert.ok(state.telemetry);

    assert.ok(
        ["won", "lost", "roundLimit"]
            .includes(state.outcome)
    );

    const c = state.telemetry.counters;

    // Validate complete player energy conservation.

    const generated =
        (c["player.energyGenerated"] ?? 0) +
        (c["player.deferredEnergyGenerated"] ?? 0);

    const accounted =
        (c["player.energySpent"] ?? 0) +
        (c["player.energyOvercharged"] ?? 0) +
        (c["player.energyExpired"] ?? 0) +
        state.finalState.energy;

    assert.equal(
        generated,
        accounted,
        "Player energy conservation failed"
    );

    assert.equal(c["enemy.totalCardsRemaining"], 40);

    assert.ok(
        (c["enemy.combatCardsPlayed"] ?? 0) <=
        (c["enemy.turnsStarted"] ?? 0)
    );

    for (const value of Object.values(c)) {
        assert.ok(Number.isFinite(value));
    }

    for (const round of state.rounds) {
        for (const action of round.actions) {
            assert.equal(action.after.total, 40);

            assert.ok(
                action.after.energy >= 0 &&
                action.after.energy <= 10
            );

            if (action.type === "combat") {
                assert.ok(action.cost >= 0);
                assert.ok(
                    action.energyBefore >= action.cost
                );
            }
        }
    }
}

function pairGroup() {
    return {
        encounters: 0,
        bothWon: 0,
        bothLost: 0,
        improved: 0,
        regressed: 0,
        incomplete: 0
    };
}

function updatePair(group, a, b) {
    group.encounters++;

    if (
        a === "roundLimit" ||
        b === "roundLimit"
    ) {
        group.incomplete++;
        return;
    }

    if (a === "won" && b === "won") {
        group.bothWon++;
    } else if (a === "lost" && b === "lost") {
        group.bothLost++;
    } else if (a === "lost" && b === "won") {
        group.improved++;
    } else if (a === "won" && b === "lost") {
        group.regressed++;
    }
}

(async () => {
    const baseline = [];

    const input = readline.createInterface({
        input: fs.createReadStream(source),
        crlfDelay: Infinity
    });

    for await (const line of input) {
        if (!line.trim()) continue;

        const row = JSON.parse(line);

        if (true) {
            baseline.push({
                classId: row.classId,
                bossId: row.bossId,
                minionId: row.minionId ?? null,
                corruption: row.corruption ?? null,
                seed: row.seed
            });
        }
    }

    assert.equal(baseline.length, 11200);

    assert.equal(
        new Set(baseline.map(identity)).size,
        11200
    );

    const counts = {};

    for (const row of baseline) {
        const k = row.classId + ":" + (
            row.minionId
                ? `${row.minionId}@${row.corruption}`
                : row.bossId
        );

        counts[k] = (counts[k] ?? 0) + 1;
    }

    assert.equal(Object.keys(counts).length, 112);

    for (const count of Object.values(counts)) {
        assert.equal(count, 100);
    }

    console.log("PASS: 11,200 unique encounters");
    console.log("PASS: 100 seeds per matchup");

    const snapshots = {};

    for (const [name, archive] of Object.entries(
        versions
    )) {
        const path =
            `archive/${archive}/classIntegrationTests.html`;

        snapshots[name] = fs.readFileSync(path);

        assert.ok(snapshots[name].length > 0);
    }

    assert.equal(
        new Set(
            Object.values(snapshots).map(buffer =>
                crypto.createHash("sha256")
                    .update(buffer)
                    .digest("hex")
            )
        ).size,
        3
    );

    console.log("PASS: Three distinct strategy snapshots");

    fs.mkdirSync(output, { recursive: false });

    const browser = await chromium.launch({
        headless: true
    });

    const errors = [];
    const groups = {};
    const paired = {};
    const outcomes = new Map();
    const durations = {};
    const unfinished = [];

    const started = perf.now();

    let completed = 0;
    let repeated = 0;
    let fixtureMatches = 0;

    try {
        for (const name of names) {
            console.log(`\n========== ${name} ==========`);

            const context = await browser.newContext();

            const page = await context.newPage();

            page.on("pageerror", error =>
                errors.push(error.message)
            );

            let intercepted = 0;

            await page.route(
                "**/dev/classIntegrationTests.html*",
                async route => {
                    intercepted++;

                    await route.fulfill({
                        status: 200,
                        contentType: "text/html",
                        body: snapshots[name]
                    });
                }
            );

            await page.goto(url);

            assert.equal(intercepted, 1);

            await page.evaluate(() => {
                FULL_ENCOUNTER = true;
                ROUND_LIMIT = 50;
            });

            const run = row => page.evaluate(
                async row => await testMatchup(
                    row.classId,
                    row.bossId,
                    row.seed,
                    row.minionId,
                    row.corruption,
                    "original",
                    "experienced"
                ),
                row
            );

            const fixturePath =
                `archive/${versions[name]}/` +
                "experienced-energy-validation-results.json";

            const fixtures = JSON.parse(
                fs.readFileSync(fixturePath, "utf8")
            ).results;

            assert.equal(fixtures.length, 112);

            for (const fixture of fixtures) {
                const state = await run({
                    classId: fixture.classId,
                    bossId: fixture.bossId,
                    seed: fixture.seed,
                    minionId: fixture.minionId ?? null,
                    corruption: fixture.corruption ?? null
                });

                assert.deepEqual(
                    state,
                    fixture.experienced,
                    `${name}: archived fixture mismatch`
                );

                fixtureMatches++;
            }

            console.log(
                "PASS: 112/112 archived fixtures reproduced"
            );

            groups[name] = {};

            const firstHashes = [];

            const fd = fs.openSync(
                `${output}/${name}-encounters.jsonl`,
                "wx"
            );

            const versionStart = perf.now();

            try {
                for (let i = 0; i < baseline.length; i++) {
                    const row = baseline[i];
                    const start = perf.now();

                    const state = await run(row);

                    const ms = perf.now() - start;

                    validate(state);

                    assert.equal(errors.length, 0);

                    if (i < 112) {
                        firstHashes.push(hash(state));
                    }

                    const id = identity(row);

                    if (!outcomes.has(id)) {
                        outcomes.set(id, {});
                    }

                    outcomes.get(id)[name] = state.outcome;

                    const keys = [
                        "overall",
                        row.minionId ? "minions" : "bosses",
                    `class:${row.classId}`,
                    `class:${row.classId}:${
                        row.minionId ? "minions" : "bosses"
                    }`,
                    `${row.classId}:${
                        row.minionId
                            ? `${row.minionId}@${row.corruption}`
                            : row.bossId
                    }`,
                        row.minionId
                            ? `${row.minionId}@${row.corruption}`
                            : row.bossId
                    ];

                    if (row.minionId) {
                        keys.push(
                            `corruption:${row.corruption}`
                        );
                    }

                    for (const k of keys) {
                        groups[name][k] ??= createGroup();

                        update(groups[name][k], state);
                    }

                    if (state.outcome === "roundLimit") {
                        unfinished.push({
                            version: name,
                            ...row,
                            finalState: state.finalState
                        });
                    }

                    fs.writeSync(
                        fd,
                        JSON.stringify({
                            ...row,
                            ms,
                            state
                        }) + "\n"
                    );

                    completed++;

                    if ((i + 1) % 200 === 0) {
                        fs.fsyncSync(fd);

                        console.log(
                            `${name}: ${i + 1}/11200 | ` +
                            `Total: ${completed}/33600 | ` +
                            `Wins: ${groups[name].overall.wins} | ` +
                            `${((perf.now() - versionStart) / 1000).toFixed(1)}s`
                        );
                    }
                }

                for (let i = 0; i < 112; i++) {
                    const state = await run(baseline[i]);

                    assert.equal(
                        hash(state),
                        firstHashes[i],
                        `${name}: reproducibility mismatch`
                    );

                    repeated++;
                }

                fs.fsyncSync(fd);

                durations[name] =
                    (perf.now() - versionStart) / 1000;

                console.log(
                    "PASS: 112/112 reproducibility checks"
                );
            } finally {
                fs.closeSync(fd);
                await context.close();
            }
        }

        assert.equal(completed, 33600);
        assert.equal(repeated, 336);
        assert.equal(fixtureMatches, 336);
        assert.equal(errors.length, 0);

        for (const name of names) {
            assert.equal(
                groups[name].bosses.encounters, 2800
            );

            assert.equal(
                groups[name].minions.encounters, 8400
            );
        }

        const comparisons = [
            ["Baseline", "RetentionV1"],
            ["Baseline", "RetentionV2"],
            ["RetentionV1", "RetentionV2"]
        ];

        for (const [a, b] of comparisons) {
            const label = `${a} -> ${b}`;

            paired[label] = {};

            for (const row of baseline) {
                const result = outcomes.get(identity(row));

                const keys = [
                    "overall",
                    row.minionId ? "minions" : "bosses",
                    `class:${row.classId}`,
                    `class:${row.classId}:${
                        row.minionId ? "minions" : "bosses"
                    }`,
                    `${row.classId}:${
                        row.minionId
                            ? `${row.minionId}@${row.corruption}`
                            : row.bossId
                    }`,
                    row.minionId
                        ? `${row.minionId}@${row.corruption}`
                        : row.bossId
                ];

                for (const k of keys) {
                    paired[label][k] ??= pairGroup();

                    updatePair(
                        paired[label][k],
                        result[a],
                        result[b]
                    );
                }
            }
        }

        const summary = {
            completed,
            repeated,
            fixtureMatches,
            browserErrors: errors.length,
            seconds: (perf.now() - started) / 1000,
            durations,
            unfinished: unfinished.length,
            groups: Object.fromEntries(
                names.map(name => [
                    name,
                    Object.fromEntries(
                        Object.entries(groups[name]).map(
                            ([k, g]) => [k, summarize(g)]
                        )
                    )
                ])
            ),
            paired
        };

        fs.writeFileSync(
            `${output}/summary.json`,
            JSON.stringify(summary, null, 2)
        );

        fs.writeFileSync(
            `${output}/aggregation.json`,
            JSON.stringify(groups, null, 2)
        );

        fs.writeFileSync(
            `${output}/unfinished.json`,
            JSON.stringify(unfinished, null, 2)
        );


        const compact = g => ({
            Encounters: g.Encounters,
            Wins: g.Wins,
            Losses: g.Losses,
            Incomplete: g.Incomplete,
            WinRate: g.WinRate,
            AvgRounds: g.AvgRounds,
            WinningSanity: g.WinningSanity,
            DamagePerRound: g.DamagePerRound,
            DamagePerEnergy: g.DamagePerEnergy,
            ExpiredEnergyPct: g.ExpiredEnergyPct,
            FullDiscardPct: g.FullDiscardPct,
            RetentionPct: g.RetentionPct,
            AvgRetained: g.AvgRetained
        });

        for (const category of [
            "overall", "bosses", "minions"
        ]) {
            console.log(
                `\n========== ${category.toUpperCase()} ==========`
            );

            console.table(names.map(name => ({
                Strategy: name,
                ...compact(summary.groups[name][category])
            })));
        }

        const classes = ["bear", "owl", "bunny", "wolf"];

        console.log("\n========== CLASS BOSS RESULTS ==========");

        console.table(classes.flatMap(classId =>
            names.map(name => ({
                Class: classId,
                Strategy: name,
                ...compact(summary.groups[name][
                    `class:${classId}:bosses`
                ])
            }))
        ));

        console.log("\n========== CLASS MINION RESULTS ==========");

        console.table(classes.flatMap(classId =>
            names.map(name => ({
                Class: classId,
                Strategy: name,
                ...compact(summary.groups[name][
                    `class:${classId}:minions`
                ])
            }))
        ));

        console.log("\n========== BOSS MATCHUP WIN RATES ==========");

        console.table(
            Object.keys(counts)
                .filter(k => !k.includes("@"))
                .map(k => ({
                    Matchup: k,
                    ...Object.fromEntries(
                        names.map(name => [
                            name,
                            summary.groups[name][k].WinRate
                        ])
                    )
                }))
        );

        console.log("\n========== MINION CORRUPTION ==========");

        console.table([0.25, 0.5, 0.75].map(level => ({
            Corruption: level,
            ...Object.fromEntries(
                names.map(name => [
                    name,
                    summary.groups[name][
                        `corruption:${level}`
                    ].WinRate
                ])
            )
        })));

        console.log("\n========== PAIRED BOSS OUTCOMES ==========");

        console.table(
            Object.entries(paired).flatMap(([name, g]) =>
                ["bosses", ...classes.map(
                    id => `class:${id}:bosses`
                )].map(k => ({
                    Comparison: name,
                    Group: k,
                    Improved: g[k].improved,
                    Regressed: g[k].regressed,
                    NetChange:
                        g[k].improved - g[k].regressed,
                    Incomplete: g[k].incomplete
                }))
            )
        );

        console.log("\n========== FINAL VALIDATION ==========");

        console.table({
            BenchmarkEncounters: completed,
            ArchivedFixtureMatches: fixtureMatches,
            ReproducibilityChecks: repeated,
            TotalExecutions:
                completed + fixtureMatches + repeated,
            Incomplete: unfinished.length,
            BrowserErrors: errors.length,
            Seconds: summary.seconds.toFixed(2)
        });

        console.log("PASS: All 33,600 encounters evaluated");
        console.log("PASS: Archived strategy equivalence");
        console.log("PASS: Deck conservation");
        console.log("PASS: Legal energy expenditure");
        console.log("PASS: Enemy combat restrictions");
        console.log("PASS: Zero browser errors");
        console.log("Results:", output);

    } finally {
        await browser.close();
    }
})().catch(error => {
    console.error("BENCHMARK FAILED:", error);
    process.exitCode = 1;
});
