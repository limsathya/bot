const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'pause',
    description: 'Pause the current song',
    aliases: ['pa'],
    async execute(interaction, args) {
        const { getQueue } = require('./play');
        const queue = getQueue(interaction.guild.id);
        
        if (!queue.songs.length || !queue.playing) {
            return interaction.reply('❌ No song is currently playing!');
        }

        if (!queue.player) {
            return interaction.reply('❌ No audio player found!');
        }

        queue.player.pause();
        
        const embed = new EmbedBuilder()
            .setColor('#ff9900')
            .setTitle('⏸️ Music Paused')
            .setDescription(`**${queue.songs[0].title}** has been paused`)
            .addFields(
                { name: 'Status', value: 'Paused', inline: true },
                { name: 'Use /resume', value: 'to continue playing', inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('pause')
        .setDescription('Pause the current song')
}; 