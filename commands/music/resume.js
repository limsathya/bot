const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'resume',
    description: 'Resume the paused song',
    aliases: ['r'],
    async execute(interaction, args) {
        const { getQueue } = require('./play');
        const queue = getQueue(interaction.guild.id);
        
        if (!queue.songs.length || !queue.playing) {
            return interaction.reply('❌ No song is currently playing!');
        }

        if (!queue.player) {
            return interaction.reply('❌ No audio player found!');
        }

        queue.player.unpause();
        
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('▶️ Music Resumed')
            .setDescription(`**${queue.songs[0].title}** has been resumed`)
            .addFields(
                { name: 'Status', value: 'Playing', inline: true },
                { name: 'Volume', value: `${queue.volume}%`, inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('resume')
        .setDescription('Resume the paused song')
}; 