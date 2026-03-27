const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

function _filePath(guildId) {
  return path.join(DATA_DIR, `${guildId}.json`);
}

function loadGuild(guildId) {
  const fp = _filePath(guildId);
  if (!fs.existsSync(fp)) return { players: {} };
  try {
    return JSON.parse(fs.readFileSync(fp, 'utf-8'));
  } catch {
    return { players: {} };
  }
}

function saveGuild(guildId, data) {
  fs.writeFileSync(_filePath(guildId), JSON.stringify(data, null, 2));
}

function getPlayer(guildId, userId, username) {
  const guild = loadGuild(guildId);
  if (!guild.players[userId]) {
    guild.players[userId] = {
      username,
      coins: 0,
      totalPans: 0,
      inventory: [],
      lastPan: 0,
    };
    saveGuild(guildId, guild);
  }
  return { guild, player: guild.players[userId] };
}

function savePlayer(guildId, userId, guild, player) {
  guild.players[userId] = player;
  saveGuild(guildId, guild);
}

module.exports = { loadGuild, saveGuild, getPlayer, savePlayer };
