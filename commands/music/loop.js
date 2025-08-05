const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'loop',
    description: 'Toggle loop for current song',
    aliases: ['l'],
    async execute(interaction, args) {
        const { getQueue } = require('./play');
        const queue = getQueue(interaction.guild.id);
        
        if (!queue.songs.length) {
            return interaction.reply('❌ No songs in the queue!');
        }

        queue.loop = !queue.loop;
        
        const embed = new EmbedBuilder()
            .setColor(queue.loop ? '#00ff00' : '#ff0000')
            .setTitle('🔁 Loop')
            .setDescription(`Loop is now **${queue.loop ? 'enabled' : 'disabled'}**`)
            .addFields(
                { name: 'Status', value: queue.loop ? '🟢 Enabled' : '🔴 Disabled', inline: true },
                { name: 'Function', value: 'Repeats current song', inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('loop')
        .setDescription('Toggle loop for current song')
}; 