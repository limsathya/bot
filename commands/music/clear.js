const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'clear',
    description: 'Clear the music queue',
    aliases: ['cl'],
    async execute(interaction, args) {
        const { getQueue } = require('./play');
        const queue = getQueue(interaction.guild.id);
        
        if (!queue.songs.length) {
            return interaction.reply('❌ No songs in the queue!');
        }

        const songCount = queue.songs.length;
        queue.songs = [];
        
        const embed = new EmbedBuilder()
            .setColor('#ff0000')
            .setTitle('🗑️ Queue Cleared')
            .setDescription(`Cleared **${songCount} songs** from the queue`)
            .addFields(
                { name: 'Songs Removed', value: songCount.toString(), inline: true },
                { name: 'Queue Status', value: 'Empty', inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('clear')
        .setDescription('Clear the music queue')
}; 