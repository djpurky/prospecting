const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getPlayer } = require('../db');
const { LOOT_TIERS } = require('../loot');

const TIER_ORDER = ['MYTHIC', 'LEGENDARY', 'EPIC', 'RARE', 'UNCOMMON', 'COMMON'];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('inventory')
    .setDescription('View your prospecting inventory and stats.')
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('View another player\'s inventory')
        .setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const guildId = interaction.guildId;
    const { player } = getPlayer(guildId, target.id, target.username);

    if (player.totalPans === 0) {
      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0x95a5a6)
            .setTitle(`🎒 ${target.username}'s Inventory`)
            .setDescription('Nothing here yet! Use `/pan` to start prospecting.')
            .setFooter({ text: 'Prospecting Bot' })
        ],
        ephemeral: true
      });
    }

    // Group inventory by tier
    const grouped = {};
    for (const entry of player.inventory) {
      const tier = entry.tierKey || 'COMMON';
      if (!grouped[tier]) grouped[tier] = [];
      grouped[tier].push(entry);
    }

    const fields = [];
    for (const tierKey of TIER_ORDER) {
      if (!grouped[tierKey]) continue;
      const tierInfo = LOOT_TIERS[tierKey];
      const lines = grouped[tierKey]
        .sort((a, b) => b.count - a.count)
        .map(e => `${e.emoji} ${e.name} ×${e.count}`)
        .join('\n');
      fields.push({ name: `${tierInfo.emoji} ${tierInfo.label}`, value: lines, inline: true });
    }

    const embed = new EmbedBuilder()
      .setColor(0x9b59b6)
      .setTitle(`🎒 ${target.username}'s Inventory`)
      .setDescription(`💰 **${player.coins.toLocaleString()} coins** · ⛏️ **${player.totalPans} pans**`)
      .addFields(fields)
      .setFooter({ text: 'Prospecting Bot • /pan to find more!' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};
