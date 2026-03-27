const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getPlayer } = require('../db');
const { LOOT_TIERS } = require('../loot');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('stats')
    .setDescription('View your prospecting stats.')
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('View another player\'s stats')
        .setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const guildId = interaction.guildId;
    const { player } = getPlayer(guildId, target.id, target.username);

    // Count items per tier
    const tierCounts = {};
    let totalItems = 0;
    for (const entry of player.inventory) {
      const tk = entry.tierKey || 'COMMON';
      tierCounts[tk] = (tierCounts[tk] || 0) + entry.count;
      totalItems += entry.count;
    }

    const tierLines = Object.entries(tierCounts)
      .sort(([a], [b]) => {
        const order = ['MYTHIC', 'LEGENDARY', 'EPIC', 'RARE', 'UNCOMMON', 'COMMON'];
        return order.indexOf(a) - order.indexOf(b);
      })
      .map(([k, v]) => {
        const t = LOOT_TIERS[k];
        return `${t.emoji} ${t.label}: **${v}**`;
      })
      .join('\n') || 'No items yet.';

    const cooldownLeft = Math.max(0, 15000 - (Date.now() - player.lastPan));
    const cooldownStr = cooldownLeft > 0
      ? `⏳ ${Math.ceil(cooldownLeft / 1000)}s remaining`
      : '✅ Ready to pan!';

    const embed = new EmbedBuilder()
      .setColor(0x3498db)
      .setTitle(`⛏️ ${target.username}'s Stats`)
      .addFields(
        { name: '🪙 Total Coins', value: player.coins.toLocaleString(), inline: true },
        { name: '⛏️ Total Pans', value: String(player.totalPans), inline: true },
        { name: '📦 Total Items', value: String(totalItems), inline: true },
        { name: '🎒 Items by Tier', value: tierLines, inline: false },
        { name: '⏱️ Pan Cooldown', value: cooldownStr, inline: false },
      )
      .setFooter({ text: 'Prospecting Bot' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};
