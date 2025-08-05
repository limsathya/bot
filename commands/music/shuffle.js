const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'shuffle',
    description: 'Shuffle the music queue',
    aliases: ['sh'],
    async execute(interaction, args) {
        const { getQueue } = require('./play');
        const queue = getQueue(interaction.guild.id);
        
        if (!queue.songs.length || queue.songs.length < 2) {
            return interaction.reply('❌ Need at least 2 songs to shuffle!');
        }

        // Keep the first song (currently playing) and shuffle the rest
        const currentSong = queue.songs[0];
        const upcomingSongs = queue.songs.slice(1);
        
        // Fisher-Yates shuffle algorithm
        for (let i = upcomingSongs.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [upcomingSongs[i], upcomingSongs[j]] = [upcomingSongs[j], upcomingSongs[i]];
        }
        
        queue.songs = [currentSong, ...upcomingSongs];
        
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('🔀 Queue Shuffled')
            .setDescription(`Shuffled **${upcomingSongs.length} songs** in the queue`)
            .addFields(
                { name: 'Current Song', value: currentSong.title, inline: true },
                { name: 'Queue Length', value: `${queue.songs.length} songs`, inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('shuffle')
        .setDescription('Shuffle the music queue')
}; 