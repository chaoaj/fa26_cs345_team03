const MINION_CATALOG = Object.freeze([
  {
    id: "thornback",
    name: "Thornback",
    bossId: "corruptedSpikyBeast",
    portrait: "assets/minions/thornback.png",
    maxSanity: 50,
    damage: 5
  },
  {
    id: "blightedSongbird",
    name: "Blighted Songbird",
    bossId: "corruptedBird",
    portrait: "assets/minions/blighted-songbird.png",
    maxSanity: 60,
    damage: 6
  },
  {
    id: "duskwatch",
    name: "Duskwatch",
    bossId: "corruptedOwl",
    portrait: "assets/minions/duskwatch.png",
    maxSanity: 70,
    damage: 8
  },
  {
    id: "witheredFawn",
    name: "Withered Fawn",
    bossId: "corruptedDeer",
    portrait: "assets/minions/withered-fawn.png",
    maxSanity: 80,
    damage: 8
  },
  {
    id: "hollowclaw",
    name: "Hollowclaw",
    bossId: "corruptedBear",
    portrait: "assets/minions/hollowclaw.png",
    maxSanity: 90,
    damage: 10
  },
  {
    id: "shadowfoot",
    name: "Shadowfoot",
    bossId: "corruptedRabbit",
    portrait: "assets/minions/shadowfoot.png",
    maxSanity: 100,
    damage: 10
  },
  {
    id: "duskfang",
    name: "Duskfang",
    bossId: "corruptedWolf",
    portrait: "assets/minions/duskfang.png",
    maxSanity: 120,
    damage: 12
  }
]);

function getMinionDefinition(id) {
  return MINION_CATALOG.find(minion => minion.id === id) ?? null;
}
