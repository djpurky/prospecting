const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { rollLoot, rollItemCount } = require('../loot');
const { getPlayer, savePlayer } = require('../db');

const COOLDOWN_MS = 15_000; // 15 seconds between pans

// Build the ASCII-style progress bar
function progressBar(pct, width = 20) {
  const filled = Math.round((pct / 100) * width);
  const bar = '█'.repeat(filled) + '░'.repeat(width - filled);
  return `[${bar}] ${pct}%`;
}

// Build a "scanning" status string
function scanStatus(pct) {
  if (pct < 20) return '🌊 Sifting through sediment...';
  if (pct < 40) return '🪣 Panning the riverbed...';
  if (pct < 60) return '🔍 Spotting glimmers...';
  if (pct < 80) return '✨ Something\'s catching the light...';
  if (pct < 100) return '💫 Almost there...';
  return '🎉 Pan complete!';
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pan')
    .setDescription('Pan for gold and gems in the river!'),

  async execute(interaction) {
    const guildId = interaction.guildId;
    const userId = interaction.user.id;
    const username = interaction.user.username;

    const { guild, player } = getPlayer(guildId, userId, username);

    // Cooldown check
    const now = Date.now();
    const remaining = COOLDOWN_MS - (now - player.lastPan);
    if (remaining > 0) {
      const secs = Math.ceil(remaining / 1000);
      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xe74c3c)
            .setTitle('⏳ Cooldown!')
            .setDescription(`You need to rest your pan! Try again in **${secs}s**.`)
            .setFooter({ text: 'Prospecting Bot' })
        ],
        ephemeral: true
      });
    }

    // Determine final progress (80 or 100)
    const finalProgress = Math.random() < 0.25 ? 100 : 80;

    // Reply with initial embed
    const initEmbed = new EmbedBuilder()
      .setColor(0x3498db)
      .setTitle('🏞️ Prospecting...')
      .setDescription(`${progressBar(0)}\n\n${scanStatus(0)}`)
      .setFooter({ text: `${username} is panning • ${finalProgress === 100 ? 'Something special is near...' : 'Feeling lucky?'}` });

    await interaction.reply({ embeds: [initEmbed] });

    // Animate progress bar: steps from 0 → finalProgress
    const steps = [5, 10, 18, 28, 40, 52, 62, 72, finalProgress === 100 ? 85 : 75, finalProgress];
    const stepDelay = 900; // ms between updates

    for (let i = 0; i < steps.length; i++) {
      await new Promise(r => setTimeout(r, stepDelay));
      const pct = steps[i];
      const updating = new EmbedBuilder()
        .setColor(pct >= 80 ? 0xf39c12 : 0x3498db)
        .setTitle('🏞️ Prospecting...')
        .setDescription(`${progressBar(pct)}\n\n${scanStatus(pct)}`)
        .setFooter({ text: `${username} is panning • ${finalProgress === 100 ? '✨ Max yield incoming!' : ''}` });

      await interaction.editReply({ embeds: [updating] });
    }

    // Short pause before reveal
    await new Promise(r => setTimeout(r, 800));

    // Roll loot based on final progress
    const count = rollItemCount();
    const drops = [];
    let totalValue = 0;

    for (let i = 0; i < count; i++) {
      const { tier, item } = rollLoot(finalProgress);
      drops.push({ tier, item });
      totalValue += item.value;

      // Save to inventory
      const existing = player.inventory.find(e => e.name === item.name);
      if (existing) {
        existing.count += 1;
      } else {
        player.inventory.push({ name: item.name, emoji: item.emoji, tierKey: item.tierKey, count: 1 });
      }
    }

    player.coins += totalValue;
    player.totalPans += 1;
    player.lastPan = Date.now();
    savePlayer(guildId, userId, guild, player);

    // Build loot lines
    const lootLines = drops.map(({ tier, item }) =>
      `${item.emoji} **${item.name}** — ${tier.emoji} *${tier.label}* — 🪙 **${item.value.toLocaleString()} coins**`
    ).join('\n');

    const isHundred = finalProgress === 100;

    const resultEmbed = new EmbedBuilder()
      .setColor(isHundred ? 0xf39c12 : 0x2ecc71)
      .setTitle(isHundred ? '🌟 PERFECT PAN! Maximum Yield!' : '✅ Pan Complete!')
      .setDescription(
        `${progressBar(finalProgress)}\n\n` +
        `**You found ${count} item${count > 1 ? 's' : ''}!**\n\n` +
        lootLines +
        `\n\n💰 **+${totalValue.toLocaleString()} coins this pan**`
      )
      .addFields(
        { name: '🏦 Total Coins', value: `🪙 ${player.coins.toLocaleString()}`, inline: true },
        { name: '⛏️ Total Pans', value: `${player.totalPans}`, inline: true },
      )
      .setFooter({ text: `${username} • Use /inventory to see your collection` })
      .setTimestamp();

    await interaction.editReply({ embeds: [resultEmbed] });
  }
};
