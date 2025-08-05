const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getVoiceConnection } = require('@discordjs/voice');

module.exports = {
    name: 'music-admin',
    description: 'Admin commands for music management (Owner Only)',
    aliases: ['musicadmin'],
    async execute(interaction, args) {
        // Check if user is bot owner
        const ownerId = process.env.OWNER_ID || 'your_owner_id_here';
        
        // Handle slash command
        if (interaction.isCommand()) {
            if (interaction.user.id !== ownerId) {
                return interaction.reply({ 
                    content: '❌ This command is only available to the bot owner!', 
                    ephemeral: true 
                });
            }

            const action = interaction.options.getString('action');
            const guild = interaction.guild;

            switch (action) {
                case 'disconnect':
                    const connection = getVoiceConnection(guild.id);
                    if (connection) {
                        connection.destroy();
                        const embed = new EmbedBuilder()
                            .setColor('#ff0000')
                            .setTitle('🎵 Music Admin - Disconnect')
                            .setDescription('Forcefully disconnected from voice channel')
                            .setTimestamp();
                        await interaction.reply({ embeds: [embed] });
                    } else {
                        await interaction.reply({ 
                            content: 'Not connected to any voice channel!', 
                            ephemeral: true 
                        });
                    }
                    break;

                case 'status':
                    const currentConnection = getVoiceConnection(guild.id);
                    const statusEmbed = new EmbedBuilder()
                        .setColor('#0099ff')
                        .setTitle('🎵 Music Admin - Status')
                        .addFields(
                            { name: 'Connected', value: currentConnection ? 'Yes' : 'No', inline: true },
                            { name: 'Guild', value: guild.name, inline: true },
                            { name: 'Guild ID', value: guild.id, inline: true }
                        )
                        .setTimestamp();
                    
                    if (currentConnection) {
                        const player = currentConnection.state.subscription?.player;
                        statusEmbed.addFields(
                            { name: 'Player Status', value: player ? 'Active' : 'Inactive', inline: true },
                            { name: 'Voice Channel', value: currentConnection.joinConfig.channelId, inline: true }
                        );
                    }
                    
                    await interaction.reply({ embeds: [statusEmbed] });
                    break;

                case 'force-stop':
                    const forceConnection = getVoiceConnection(guild.id);
                    if (forceConnection) {
                        const player = forceConnection.state.subscription?.player;
                        if (player) {
                            player.stop();
                        }
                        forceConnection.destroy();
                        
                        const forceEmbed = new EmbedBuilder()
                            .setColor('#ff0000')
                            .setTitle('🎵 Music Admin - Force Stop')
                            .setDescription('Forcefully stopped music and disconnected')
                            .setTimestamp();
                        await interaction.reply({ embeds: [forceEmbed] });
                    } else {
                        await interaction.reply({ 
                            content: 'Not connected to any voice channel!', 
                            ephemeral: true 
                        });
                    }
                    break;
            }
            return;
        }

        // Handle message command
        const message = interaction;
        if (message.author.id !== ownerId) {
            return message.reply('❌ This command is only available to the bot owner!');
        }

        const action = args[0];
        const guild = message.guild;

        if (!action) {
            const helpEmbed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle('🎵 Music Admin Commands')
                .setDescription('Available commands:')
                .addFields(
                    { name: 'disconnect', value: '!music-admin disconnect', inline: false },
                    { name: 'status', value: '!music-admin status', inline: false },
                    { name: 'force-stop', value: '!music-admin force-stop', inline: false }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [helpEmbed] });
            return;
        }

        switch (action) {
            case 'disconnect':
                const connection = getVoiceConnection(guild.id);
                if (connection) {
                    connection.destroy();
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setTitle('🎵 Music Admin - Disconnect')
                        .setDescription('Forcefully disconnected from voice channel')
                        .setTimestamp();
                    await message.reply({ embeds: [embed] });
                } else {
                    await message.reply('Not connected to any voice channel!');
                }
                break;

            case 'status':
                const currentConnection = getVoiceConnection(guild.id);
                const statusEmbed = new EmbedBuilder()
                    .setColor('#0099ff')
                    .setTitle('🎵 Music Admin - Status')
                    .addFields(
                        { name: 'Connected', value: currentConnection ? 'Yes' : 'No', inline: true },
                        { name: 'Guild', value: guild.name, inline: true },
                        { name: 'Guild ID', value: guild.id, inline: true }
                    )
                    .setTimestamp();
                
                if (currentConnection) {
                    const player = currentConnection.state.subscription?.player;
                    statusEmbed.addFields(
                        { name: 'Player Status', value: player ? 'Active' : 'Inactive', inline: true },
                        { name: 'Voice Channel', value: currentConnection.joinConfig.channelId, inline: true }
                    );
                }
                
                await message.reply({ embeds: [statusEmbed] });
                break;

            case 'force-stop':
                const forceConnection = getVoiceConnection(guild.id);
                if (forceConnection) {
                    const player = forceConnection.state.subscription?.player;
                    if (player) {
                        player.stop();
                    }
                    forceConnection.destroy();
                    
                    const forceEmbed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setTitle('🎵 Music Admin - Force Stop')
                        .setDescription('Forcefully stopped music and disconnected')
                        .setTimestamp();
                    await message.reply({ embeds: [forceEmbed] });
                } else {
                    await message.reply('Not connected to any voice channel!');
                }
                break;

            default:
                await message.reply('Invalid action! Use: disconnect, status, force-stop');
        }
    },
    data: new SlashCommandBuilder()
        .setName('music-admin')
        .setDescription('Admin commands for music management (Owner Only)')
        .addStringOption(option =>
            option.setName('action')
                .setDescription('Action to perform')
                .setRequired(true)
                .addChoices(
                    { name: 'Disconnect', value: 'disconnect' },
                    { name: 'Status', value: 'status' },
                    { name: 'Force Stop', value: 'force-stop' }
                ))
}; 