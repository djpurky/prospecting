const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { loadGuild } = require('../db');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('See the top prospectors in this server!'),

  async execute(interaction) {
    const guildId = interaction.guildId;
    const guild = loadGuild(guildId);
    const players = Object.entries(guild.players);

    if (players.length === 0) {
      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0x95a5a6)
            .setTitle('🏆 Server Leaderboard')
            .setDescription('No one has panned yet! Be the first with `/pan`.')
        ]
      });
    }

    const sorted = players
      .map(([, p]) => p)
      .sort((a, b) => b.coins - a.coins)
      .slice(0, 10);

    const medals = ['🥇', '🥈', '🥉'];
    const lines = sorted.map((p, i) => {
      const medal = medals[i] || `**#${i + 1}**`;
      return `${medal} **${p.username}** — 🪙 ${p.coins.toLocaleString()} coins · ⛏️ ${p.totalPans} pans`;
    }).join('\n');

    const embed = new EmbedBuilder()
      .setColor(0xf39c12)
      .setTitle('🏆 Top Prospectors')
      .setDescription(lines)
      .setFooter({ text: `${interaction.guild?.name ?? 'Server'} Leaderboard • /pan to climb the ranks!` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};
