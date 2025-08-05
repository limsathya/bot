const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'autoplay',
    description: 'Toggle autoplay for similar songs',
    aliases: ['ap'],
    async execute(interaction, args) {
        const { getQueue } = require('./play');
        const queue = getQueue(interaction.guild.id);
        
        if (!queue.songs.length) {
            return interaction.reply('❌ No songs in the queue!');
        }

        queue.autoplay = !queue.autoplay;
        
        const embed = new EmbedBuilder()
            .setColor(queue.autoplay ? '#00ff00' : '#ff0000')
            .setTitle('🔄 Autoplay')
            .setDescription(`Autoplay is now **${queue.autoplay ? 'enabled' : 'disabled'}**`)
            .addFields(
                { name: 'Status', value: queue.autoplay ? '🟢 Enabled' : '🔴 Disabled', inline: true },
                { name: 'Function', value: 'Plays similar songs when queue ends', inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('autoplay')
        .setDescription('Toggle autoplay for similar songs')
}; 