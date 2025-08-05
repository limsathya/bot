const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'volume',
    description: 'Set the music volume',
    aliases: ['vol'],
    async execute(interaction, args) {
        const { getQueue } = require('./play');
        const queue = getQueue(interaction.guild.id);
        
        if (!queue.songs.length || !queue.playing) {
            return interaction.reply('❌ No music is currently playing!');
        }

        // Handle slash command
        if (interaction.isCommand()) {
            const volume = interaction.options.getInteger('volume');
            
            if (volume < 0 || volume > 100) {
                return interaction.reply({ 
                    content: 'Volume must be between 0 and 100!', 
                    ephemeral: true 
                });
            }

            queue.volume = volume;
            
            // Update current resource volume
            if (queue.player && queue.player.state.resource) {
                queue.player.state.resource.volume.setVolume(volume / 100);
            }
            
            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('🔊 Volume Changed')
                .setDescription(`Volume set to **${volume}%**`)
                .addFields(
                    { name: 'Current Song', value: queue.songs[0].title, inline: true },
                    { name: 'New Volume', value: `${volume}%`, inline: true }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
            return;
        }

        // Handle message command
        const message = interaction;
        const volume = parseInt(args[0]);
        
        if (!volume || volume < 0 || volume > 100) {
            return message.reply('Please provide a volume between 0 and 100!');
        }

        queue.volume = volume;
        
        // Update current resource volume
        if (queue.player && queue.player.state.resource) {
            queue.player.state.resource.volume.setVolume(volume / 100);
        }
        
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('🔊 Volume Changed')
            .setDescription(`Volume set to **${volume}%**`)
            .addFields(
                { name: 'Current Song', value: queue.songs[0].title, inline: true },
                { name: 'New Volume', value: `${volume}%`, inline: true }
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('volume')
        .setDescription('Set the music volume')
        .addIntegerOption(option =>
            option.setName('volume')
                .setDescription('Volume level (0-100)')
                .setRequired(true)
                .setMinValue(0)
                .setMaxValue(100))
}; 