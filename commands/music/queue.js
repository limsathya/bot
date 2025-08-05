const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'queue',
    description: 'View and manage the music queue',
    aliases: ['q'],
    async execute(interaction, args) {
        const { getQueue } = require('./play');
        const queue = getQueue(interaction.guild.id);
        
        if (!queue.songs.length) {
            return interaction.reply('❌ No songs in the queue!');
        }

        const currentSong = queue.songs[0];
        const upcomingSongs = queue.songs.slice(1, 11); // Show next 10 songs
        
        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('🎵 Music Queue')
            .setDescription(`**Now Playing:** ${currentSong.title}`)
            .addFields(
                { name: 'Duration', value: formatDuration(currentSong.duration), inline: true },
                { name: 'Requested by', value: `<@${currentSong.requestedBy}>`, inline: true },
                { name: 'Volume', value: `${queue.volume}%`, inline: true }
            )
            .setThumbnail(currentSong.thumbnail)
            .setTimestamp();

        if (upcomingSongs.length > 0) {
            const queueList = upcomingSongs.map((song, index) => 
                `**${index + 1}.** ${song.title} - ${formatDuration(song.duration)} (Requested by <@${song.requestedBy}>)`
            ).join('\n');
            
            embed.addFields({
                name: `📋 Upcoming Songs (${upcomingSongs.length}/${queue.songs.length - 1})`,
                value: queueList,
                inline: false
            });
        }

        // Add queue settings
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
        .setName('queue')
        .setDescription('View and manage the music queue')
};

function formatDuration(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
} 