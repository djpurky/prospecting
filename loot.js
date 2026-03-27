// ─── LOOT TABLES ────────────────────────────────────────────────────────────
// Each tier has: name, emoji, rarity (weight), value (coins), minProgress, maxProgress

const LOOT_TIERS = {
  COMMON: {
    label: 'Common',
    color: 0x95a5a6,
    emoji: '🪨',
    items: [
      { name: 'Dirt Clump',        emoji: '🟫', value: 2,   weight: 40 },
      { name: 'Pebble',            emoji: '⚫', value: 3,   weight: 35 },
      { name: 'Mudstone',          emoji: '🪨', value: 5,   weight: 25 },
    ]
  },
  UNCOMMON: {
    label: 'Uncommon',
    color: 0x2ecc71,
    emoji: '💚',
    items: [
      { name: 'Coal Chunk',        emoji: '🖤', value: 15,  weight: 40 },
      { name: 'Iron Nugget',       emoji: '⚙️',  value: 20,  weight: 35 },
      { name: 'Copper Ore',        emoji: '🟤', value: 25,  weight: 25 },
    ]
  },
  RARE: {
    label: 'Rare',
    color: 0x3498db,
    emoji: '💙',
    items: [
      { name: 'Silver Vein',       emoji: '🔘', value: 75,  weight: 40 },
      { name: 'Sapphire Shard',    emoji: '💎', value: 100, weight: 35 },
      { name: 'Gold Nugget',       emoji: '🟡', value: 120, weight: 25 },
    ]
  },
  EPIC: {
    label: 'Epic',
    color: 0x9b59b6,
    emoji: '💜',
    items: [
      { name: 'Amethyst Crystal',  emoji: '🔮', value: 300,  weight: 40 },
      { name: 'Emerald Chunk',     emoji: '💚', value: 400,  weight: 35 },
      { name: 'Ruby Ore',          emoji: '❤️',  value: 500,  weight: 25 },
    ]
  },
  LEGENDARY: {
    label: 'Legendary',
    color: 0xf39c12,
    emoji: '⭐',
    items: [
      { name: 'Diamond Vein',      emoji: '💠', value: 1500, weight: 40 },
      { name: 'Mythril Shard',     emoji: '🌀', value: 2000, weight: 35 },
      { name: 'Dragon Fossil',     emoji: '🦴', value: 3000, weight: 25 },
    ]
  },
  MYTHIC: {
    label: 'MYTHIC ✨',
    color: 0xe74c3c,
    emoji: '🌟',
    items: [
      { name: 'Ancient Artifact',  emoji: '🏺', value: 8000,  weight: 40 },
      { name: 'Void Crystal',      emoji: '🌑', value: 12000, weight: 35 },
      { name: 'Starcore Fragment', emoji: '⭐', value: 20000, weight: 25 },
    ]
  }
};

// Progress thresholds → tier chances
// progress 0–49%:   common/uncommon
// progress 50–79%:  uncommon/rare/epic
// progress 80–99%:  rare/epic/legendary
// progress 100%:    legendary/mythic guaranteed
function getTierChances(progress) {
  if (progress >= 100) {
    return { LEGENDARY: 50, MYTHIC: 50 };
  } else if (progress >= 80) {
    return { RARE: 30, EPIC: 40, LEGENDARY: 25, MYTHIC: 5 };
  } else if (progress >= 50) {
    return { UNCOMMON: 25, RARE: 40, EPIC: 25, LEGENDARY: 10 };
  } else {
    return { COMMON: 50, UNCOMMON: 35, RARE: 12, EPIC: 3 };
  }
}

function weightedRandom(items) {
  const total = items.reduce((s, i) => s + i.weight, 0);
  let r = Math.random() * total;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return items[items.length - 1];
}

function rollLoot(progress) {
  const chances = getTierChances(progress);
  const tierKeys = Object.keys(chances);
  const total = tierKeys.reduce((s, k) => s + chances[k], 0);
  let r = Math.random() * total;
  let chosenTierKey = tierKeys[tierKeys.length - 1];
  for (const k of tierKeys) {
    r -= chances[k];
    if (r <= 0) { chosenTierKey = k; break; }
  }
  const tier = LOOT_TIERS[chosenTierKey];
  const item = weightedRandom(tier.items);
  return { tier, tierKey: chosenTierKey, item };
}

// How many items drop per pan (1–3, weighted)
function rollItemCount() {
  const r = Math.random();
  if (r < 0.55) return 1;
  if (r < 0.85) return 2;
  return 3;
}

module.exports = { LOOT_TIERS, rollLoot, rollItemCount };
