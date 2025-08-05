const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'nowplaying',
    description: 'Show currently playing song',
    aliases: ['np', 'current'],
    async execute(interaction, args) {
        const { getQueue } = require('./play');
        const queue = getQueue(interaction.guild.id);
        
        if (!queue.songs.length || !queue.playing) {
            return interaction.reply('❌ No song is currently playing!');
        }

        const currentSong = queue.songs[0];
        
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('🎵 Now Playing')
            .setDescription(`**${currentSong.title}**`)
            .addFields(
                { name: 'Duration', value: formatDuration(currentSong.duration), inline: true },
                { name: 'Requested by', value: `<@${currentSong.requestedBy}>`, inline: true },
                { name: 'Volume', value: `${queue.volume}%`, inline: true }
            )
            .setThumbnail(currentSong.thumbnail)
            .setTimestamp();

        // Add queue status
        if (queue.songs.length > 1) {
            embed.addFields({
                name: '📋 Queue Status',
                value: `${queue.songs.length - 1} songs remaining`,
                inline: false
            });
        }

        // Add settings
        const settings = [];
        if (queue.autoplay) settings.push('🔄 Autoplay');
        if (queue.loop) settings.push('🔁 Loop');
        if (settings.length > 0) {
            embed.addFields({
                name: '⚙️ Settings',
                value: settings.join(' | '),
                inline: false
            });
        }

        await interaction.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('nowplaying')
        .setDescription('Show currently playing song')
};

function formatDuration(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
} 