# ⛏️ Prospecting Discord Bot

A Discord bot inspired by the Roblox Prospecting game. Pan for rare gems and ores, build your inventory, and compete on the server leaderboard!

---

## 🚀 Setup

### 1. Install Node.js
Make sure you have **Node.js v18+** installed: https://nodejs.org

### 2. Create a Discord Bot
1. Go to https://discord.com/developers/applications
2. Click **New Application** → give it a name
3. Go to **Bot** → click **Add Bot**
4. Under **Token**, click **Reset Token** and copy it
5. Under **Privileged Gateway Intents**, enable nothing extra (not needed)
6. Go to **OAuth2 → URL Generator**
   - Scopes: `bot`, `applications.commands`
   - Bot Permissions: `Send Messages`, `Embed Links`, `Use Slash Commands`
7. Copy the generated URL and invite the bot to your server

### 3. Configure the Bot
1. Rename `.env.example` to `.env`
2. Paste your bot token:
   ```
   DISCORD_TOKEN=your_token_here
   ```

### 4. Install Dependencies & Run
```bash
npm install
npm start
```

Slash commands register **globally** on first boot (can take up to 1 hour to propagate).

---

## 🎮 Commands

| Command | Description |
|---|---|
| `/pan` | Pan for treasure! Progress animates 0→80% or 0→100% |
| `/inventory` | View your collected items by tier |
| `/stats` | See your coins, pans, and cooldown |
| `/leaderboard` | Top 10 richest prospectors in the server |

---

## 💎 Loot Tiers

| Tier | Progress Required | Examples |
|---|---|---|
| Common ⚫ | Any | Dirt Clump, Pebble |
| Uncommon 💚 | Any | Coal Chunk, Iron Nugget |
| Rare 💙 | 50%+ | Silver Vein, Sapphire |
| Epic 💜 | 50%+ | Amethyst, Ruby Ore |
| Legendary ⭐ | 80%+ | Diamond Vein, Mythril |
| Mythic 🌟 | 100% only | Ancient Artifact, Void Crystal |

Getting **100% progress** (25% chance per pan) unlocks Legendary/Mythic loot!

---

## 💾 Data Storage

All player data saves automatically per-server in the `data/` folder as JSON files (`data/<guildId>.json`). No database required!

---

## ⏱️ Cooldown

There is a **15-second cooldown** between pans to keep things fair.
