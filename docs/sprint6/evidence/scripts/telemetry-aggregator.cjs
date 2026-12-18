"use strict";

const assert = require("node:assert/strict");

function createGroup() {
    return {
        encounters: 0,
        wins: 0,
        losses: 0,
        incomplete: 0,
        rounds: 0,
        counters: {},
        abilities: {}
    };
}

function addMetrics(target, source) {
    for (const [key, value] of Object.entries(source)) {
        assert.ok(
            Number.isFinite(value),
            "Invalid metric: " + key
        );

        target[key] = (target[key] ?? 0) + value;
    }
}

function addEncounter(group, state) {
    assert.ok(state.telemetry, "Missing telemetry");

    assert.equal(
        state.telemetry.schemaVersion,
        1,
        "Unsupported telemetry schema"
    );

    group.encounters++;

    if (state.outcome === "won") group.wins++;
    else if (state.outcome === "lost") group.losses++;
    else group.incomplete++;

    group.rounds +=
        state.roundsPlayed ??
        state.rounds?.length ??
        0;

    addMetrics(
        group.counters,
        state.telemetry.counters
    );

    for (const [id, metrics] of Object.entries(
        state.telemetry.abilities
    )) {
        const ability = group.abilities[id] ??= {};
        addMetrics(ability, metrics);
    }
}

function summarize(group) {
    const n = group.encounters;
    const completed = group.wins + group.losses;

    return {
        ...group,

        winRate: completed
            ? group.wins / completed
            : null,

        averageRounds: n
            ? group.rounds / n
            : null,

        averageCounters: Object.fromEntries(
            Object.entries(group.counters).map(
                ([key, value]) => [key, value / n]
            )
        ),

        abilityStatistics: Object.fromEntries(
            Object.entries(group.abilities).map(
                ([id, metrics]) => {
                    const uses = metrics.uses ?? 0;

                    return [id, {
                        ...metrics,

                        usesPerEncounter: uses / n,

                        perUse: Object.fromEntries(
                            Object.entries(metrics)
                                .filter(([key]) =>
                                    key !== "uses"
                                )
                                .map(([key, value]) => [
                                    key,
                                    uses ? value / uses : null
                                ])
                        )
                    }];
                }
            )
        )
    };
}

function aggregate(rows) {
    const groups = new Map();
    const seen = new Set();

    function add(key, state) {
        if (!groups.has(key)) {
            groups.set(key, createGroup());
        }

        addEncounter(groups.get(key), state);
    }

    for (const row of rows) {
        const {
            classId,
            bossId,
            seed,
            state
        } = row;

        const minionId = row.minionId ?? null;
        const corruption = row.corruption ?? null;

        assert.ok(classId, "Missing class ID");
        assert.ok(bossId, "Missing boss ID");
        assert.ok(Number.isFinite(seed), "Invalid seed");

        if (minionId) {
            assert.ok(
                [0.25, 0.5, 0.75].includes(corruption),
                "Invalid minion corruption"
            );
        } else {
            assert.equal(corruption, null);
        }

        const identity = JSON.stringify([
            classId,
            bossId,
            minionId,
            corruption,
            seed
        ]);

        assert.ok(
            !seen.has(identity),
            "Duplicate encounter: " + identity
        );

        seen.add(identity);

        const type = minionId ? "minion" : "boss";

        const enemy = minionId
            ? minionId + "@" + corruption
            : bossId;

        add("overall", state);
        add("class:" + classId, state);
        add("type:" + type, state);
        add("enemy:" + enemy, state);

        add(
            "matchup:" + classId + ":" + enemy,
            state
        );

        add(
            "classType:" + classId + ":" + type,
            state
        );

        if (minionId) {
            add("minion:" + minionId, state);
            add("corruption:" + corruption, state);
        }
    }

    return {
        schemaVersion: 1,
        encounters: seen.size,

        groups: Object.fromEntries(
            [...groups.entries()].map(
                ([key, group]) => [
                    key,
                    summarize(group)
                ]
            )
        )
    };
}

module.exports = { aggregate };
