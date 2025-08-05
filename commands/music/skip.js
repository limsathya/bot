const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'skip',
    description: 'Skip the current song',
    aliases: ['s'],
    async execute(interaction, args) {
        const { getQueue, playNext } = require('./play');
        const queue = getQueue(interaction.guild.id);
        
        if (!queue.songs.length || !queue.playing) {
            return interaction.reply('❌ No song is currently playing!');
        }

        const skippedSong = queue.songs[0];
        
        // Stop current player and play next song
        if (queue.player) {
            queue.player.stop();
        }
        
        const embed = new EmbedBuilder()
            .setColor('#ff9900')
            .setTitle('⏭️ Song Skipped')
            .setDescription(`**${skippedSong.title}** has been skipped`)
            .addFields(
                { name: 'Duration', value: formatDuration(skippedSong.duration), inline: true },
                { name: 'Requested by', value: `<@${skippedSong.requestedBy}>`, inline: true },
                { name: 'Queue Length', value: `${queue.songs.length - 1} songs remaining`, inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('skip')
        .setDescription('Skip the current song')
};

function formatDuration(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
} 