// Whimsy & Woe - calibrated adventure balance.
// Initial release configuration, December 2026.

const ADVENTURE_BALANCE = {
  "version": 1,
  "preparation": {
    "minionReduction": 15,
    "eventReduction": 20,
    "ordinaryBlessing": 25,
    "dangerousBlessing": 50,
    "curse": -25
  },
  "bosses": {
    "corruptedBear": {
      "baseSanity": 650,
      "damageScale": 1,
      "classModifiers": {
        "bear": {
          "attribute": "maximumSanity",
          "percentage": 10,
          "kind": "Blessing",
          "name": "Forest's Blessing",
          "source": "Boss encounter"
        },
        "owl": null,
        "bunny": {
          "attribute": "outgoingDamage",
          "percentage": -60,
          "kind": "Curse",
          "name": "Tangled Thorns",
          "source": "Boss encounter"
        },
        "wolf": {
          "attribute": "outgoingDamage",
          "percentage": -50,
          "kind": "Curse",
          "name": "Severed Bond",
          "source": "Boss encounter"
        }
      }
    },
    "corruptedOwl": {
      "baseSanity": 700,
      "damageScale": 1,
      "classModifiers": {
        "bear": {
          "attribute": "outgoingDamage",
          "percentage": 10,
          "kind": "Blessing",
          "name": "Forest's Blessing",
          "source": "Boss encounter"
        },
        "owl": {
          "attribute": "outgoingDamage",
          "percentage": 10,
          "kind": "Blessing",
          "name": "Sky's Guidance",
          "source": "Boss encounter"
        },
        "bunny": {
          "attribute": "outgoingDamage",
          "percentage": -10,
          "kind": "Curse",
          "name": "Tangled Thorns",
          "source": "Boss encounter"
        },
        "wolf": {
          "attribute": "maximumSanity",
          "percentage": -30,
          "kind": "Curse",
          "name": "Severed Bond",
          "source": "Boss encounter"
        }
      }
    },
    "corruptedDeer": {
      "baseSanity": 400,
      "damageScale": 1,
      "classModifiers": {
        "bear": {
          "attribute": "maximumSanity",
          "percentage": 25,
          "kind": "Blessing",
          "name": "Forest's Blessing",
          "source": "Boss encounter"
        },
        "owl": null,
        "bunny": {
          "attribute": "maximumSanity",
          "percentage": -20,
          "kind": "Curse",
          "name": "Tangled Thorns",
          "source": "Boss encounter"
        },
        "wolf": {
          "attribute": "maximumSanity",
          "percentage": -20,
          "kind": "Curse",
          "name": "Severed Bond",
          "source": "Boss encounter"
        }
      }
    },
    "corruptedRabbit": {
      "baseSanity": 350,
      "damageScale": 1,
      "classModifiers": {
        "bear": {
          "attribute": "maximumSanity",
          "percentage": 75,
          "kind": "Blessing",
          "name": "Forest's Blessing",
          "source": "Boss encounter"
        },
        "owl": {
          "attribute": "outgoingDamage",
          "percentage": 25,
          "kind": "Blessing",
          "name": "Sky's Guidance",
          "source": "Boss encounter"
        },
        "bunny": {
          "attribute": "maximumSanity",
          "percentage": -20,
          "kind": "Curse",
          "name": "Tangled Thorns",
          "source": "Boss encounter"
        },
        "wolf": {
          "attribute": "maximumSanity",
          "percentage": -40,
          "kind": "Curse",
          "name": "Severed Bond",
          "source": "Boss encounter"
        }
      }
    },
    "corruptedSpikyBeast": {
      "baseSanity": 2000,
      "damageScale": 1.75,
      "classModifiers": {
        "bear": {
          "attribute": "outgoingDamage",
          "percentage": 10,
          "kind": "Blessing",
          "name": "Forest's Blessing",
          "source": "Boss encounter"
        },
        "owl": {
          "attribute": "outgoingDamage",
          "percentage": 75,
          "kind": "Blessing",
          "name": "Sky's Guidance",
          "source": "Boss encounter"
        },
        "bunny": null,
        "wolf": {
          "attribute": "maximumSanity",
          "percentage": -10,
          "kind": "Curse",
          "name": "Severed Bond",
          "source": "Boss encounter"
        }
      }
    },
    "corruptedBird": {
      "baseSanity": 1000,
      "damageScale": 1.5,
      "classModifiers": {
        "bear": {
          "attribute": "maximumSanity",
          "percentage": -20,
          "kind": "Curse",
          "name": "Withered Roots",
          "source": "Boss encounter"
        },
        "owl": {
          "attribute": "outgoingDamage",
          "percentage": 75,
          "kind": "Blessing",
          "name": "Sky's Guidance",
          "source": "Boss encounter"
        },
        "bunny": null,
        "wolf": {
          "attribute": "maximumSanity",
          "percentage": -40,
          "kind": "Curse",
          "name": "Severed Bond",
          "source": "Boss encounter"
        }
      }
    },
    "corruptedWolf": {
      "baseSanity": 1300,
      "damageScale": 1,
      "classModifiers": {
        "bear": {
          "attribute": "outgoingDamage",
          "percentage": 75,
          "kind": "Blessing",
          "name": "Forest's Blessing",
          "source": "Boss encounter"
        },
        "owl": {
          "attribute": "outgoingDamage",
          "percentage": 50,
          "kind": "Blessing",
          "name": "Sky's Guidance",
          "source": "Boss encounter"
        },
        "bunny": null,
        "wolf": {
          "attribute": "maximumSanity",
          "percentage": -40,
          "kind": "Curse",
          "name": "Severed Bond",
          "source": "Boss encounter"
        }
      }
    }
  }
};

// Return the configured balance for a known boss.
function getBossBalance(bossId) {
  return Object.prototype.hasOwnProperty.call(
    ADVENTURE_BALANCE.bosses, bossId
  ) ? ADVENTURE_BALANCE.bosses[bossId] : null;
}

// Class-specific effects apply only during boss encounters.
function getBossClassModifier(bossId, classId) {
  const config = getBossBalance(bossId);
  const modifier = config?.classModifiers[classId];

  return modifier ? { ...modifier } : null;
}

// Derive preparation rewards from completed nodes.
// Declined event offers count as minion encounters.
function getBossPreparationReduction(run) {
  if (!run || !Array.isArray(run.completedNodeIds)) {
    return 0;
  }

  const preparationNodes = new Set([
    "forest-guard",
    "moonwell",
    "old-shrine",
    "rootbound-scouts",
    "withered-grove",
    "corrupted-pack"
  ]);

  const completed = [...new Set(run.completedNodeIds)]
    .filter(id => preparationNodes.has(id));

  let reduction = 0;

  for (const id of completed.slice(0, 2)) {
    const offer = run.eventOffers?.[id];

    const survivedEvent =
      offer?.status === "accepted" &&
      offer.resolved === true &&
      ["buff", "curse"].includes(offer.outcome);

    reduction += survivedEvent
      ? ADVENTURE_BALANCE.preparation.eventReduction
      : ADVENTURE_BALANCE.preparation.minionReduction;
  }

  return reduction;
}

// Reductions are additive against original boss sanity.
function getPreparedBossSanity(bossId, run) {
  const config = getBossBalance(bossId);

  if (!config) return null;

  const reduction = getBossPreparationReduction(run);

  return Math.max(
    1,
    Math.round(
      config.baseSanity * (100 - reduction) / 100
    )
  );
}
