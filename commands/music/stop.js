const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'stop',
    description: 'Stop music and clear queue',
    aliases: ['leave', 'disconnect'],
    async execute(interaction, args) {
        const { getQueue } = require('./play');
        const queue = getQueue(interaction.guild.id);
        
        if (!queue.songs.length && !queue.playing) {
            return interaction.reply('❌ No music is currently playing!');
        }

        // Clear queue and stop player
        const songCount = queue.songs.length;
        queue.songs = [];
        queue.playing = false;
        
        if (queue.player) {
            queue.player.stop();
        }
        
        if (queue.connection) {
            queue.connection.destroy();
        }
        
        const embed = new EmbedBuilder()
            .setColor('#ff0000')
            .setTitle('⏹️ Music Stopped')
            .setDescription('Music has been stopped and queue cleared')
            .addFields(
                { name: 'Songs Removed', value: songCount.toString(), inline: true },
                { name: 'Status', value: 'Disconnected', inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('stop')
        .setDescription('Stop music and clear queue')
}; 