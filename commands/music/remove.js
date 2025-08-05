const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'remove',
    description: 'Remove a song from the queue',
    aliases: ['rm'],
    async execute(interaction, args) {
        const { getQueue } = require('./play');
        const queue = getQueue(interaction.guild.id);
        
        if (!queue.songs.length) {
            return interaction.reply('❌ No songs in the queue!');
        }

        // Handle slash command
        if (interaction.isCommand()) {
            const position = interaction.options.getInteger('position');
            
            if (position < 1 || position >= queue.songs.length) {
                return interaction.reply({ 
                    content: `❌ Invalid position! Queue has ${queue.songs.length} songs.`, 
                    ephemeral: true 
                });
            }

            const removedSong = queue.songs.splice(position, 1)[0];
            
            const embed = new EmbedBuilder()
                .setColor('#ff9900')
                .setTitle('🗑️ Song Removed')
                .setDescription(`**${removedSong.title}** has been removed from the queue`)
                .addFields(
                    { name: 'Position', value: `#${position}`, inline: true },
                    { name: 'Duration', value: formatDuration(removedSong.duration), inline: true },
                    { name: 'Queue Length', value: `${queue.songs.length} songs`, inline: true }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
            return;
        }

        // Handle message command
        const message = interaction;
        const position = parseInt(args[0]);
        
        if (!position || position < 1 || position >= queue.songs.length) {
            return message.reply(`❌ Please provide a valid position (1-${queue.songs.length - 1})!`);
        }

        const removedSong = queue.songs.splice(position, 1)[0];
        
        const embed = new EmbedBuilder()
            .setColor('#ff9900')
            .setTitle('🗑️ Song Removed')
            .setDescription(`**${removedSong.title}** has been removed from the queue`)
            .addFields(
                { name: 'Position', value: `#${position}`, inline: true },
                { name: 'Duration', value: formatDuration(removedSong.duration), inline: true },
                { name: 'Queue Length', value: `${queue.songs.length} songs`, inline: true }
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('remove')
        .setDescription('Remove a song from the queue')
        .addIntegerOption(option =>
            option.setName('position')
                .setDescription('Position of the song to remove')
                .setRequired(true)
                .setMinValue(1))
};

function formatDuration(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
} 