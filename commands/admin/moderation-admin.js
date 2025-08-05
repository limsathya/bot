const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: 'moderation-admin',
    description: 'Admin commands for moderation management (Owner Only)',
    aliases: ['modadmin'],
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
            const user = interaction.options.getUser('user');
            const reason = interaction.options.getString('reason') || 'No reason provided';

            switch (action) {
                case 'force-kick':
                    if (!user) {
                        return interaction.reply({ 
                            content: 'Please provide a user!', 
                            ephemeral: true 
                        });
                    }
                    try {
                        await interaction.guild.members.kick(user, reason);
                        const embed = new EmbedBuilder()
                            .setColor('#ff0000')
                            .setTitle('🛡️ Moderation Admin - Force Kick')
                            .setDescription(`Forcefully kicked ${user.username}`)
                            .addFields(
                                { name: 'User', value: user.tag, inline: true },
                                { name: 'Reason', value: reason, inline: true }
                            )
                            .setTimestamp();
                        await interaction.reply({ embeds: [embed] });
                    } catch (error) {
                        await interaction.reply({ 
                            content: 'Failed to kick the user. Make sure I have the proper permissions.', 
                            ephemeral: true 
                        });
                    }
                    break;

                case 'force-ban':
                    if (!user) {
                        return interaction.reply({ 
                            content: 'Please provide a user!', 
                            ephemeral: true 
                        });
                    }
                    try {
                        await interaction.guild.members.ban(user, { reason: reason });
                        const embed = new EmbedBuilder()
                            .setColor('#ff0000')
                            .setTitle('🛡️ Moderation Admin - Force Ban')
                            .setDescription(`Forcefully banned ${user.username}`)
                            .addFields(
                                { name: 'User', value: user.tag, inline: true },
                                { name: 'Reason', value: reason, inline: true }
                            )
                            .setTimestamp();
                        await interaction.reply({ embeds: [embed] });
                    } catch (error) {
                        await interaction.reply({ 
                            content: 'Failed to ban the user. Make sure I have the proper permissions.', 
                            ephemeral: true 
                        });
                    }
                    break;

                case 'unban':
                    if (!user) {
                        return interaction.reply({ 
                            content: 'Please provide a user!', 
                            ephemeral: true 
                        });
                    }
                    try {
                        await interaction.guild.members.unban(user, reason);
                        const embed = new EmbedBuilder()
                            .setColor('#00ff00')
                            .setTitle('🛡️ Moderation Admin - Unban')
                            .setDescription(`Unbanned ${user.username}`)
                            .addFields(
                                { name: 'User', value: user.tag, inline: true },
                                { name: 'Reason', value: reason, inline: true }
                            )
                            .setTimestamp();
                        await interaction.reply({ embeds: [embed] });
                    } catch (error) {
                        await interaction.reply({ 
                            content: 'Failed to unban the user. Make sure I have the proper permissions.', 
                            ephemeral: true 
                        });
                    }
                    break;

                case 'clear-all':
                    try {
                        const messages = await interaction.channel.messages.fetch();
                        await interaction.channel.bulkDelete(messages);
                        const embed = new EmbedBuilder()
                            .setColor('#ff9900')
                            .setTitle('🛡️ Moderation Admin - Clear All')
                            .setDescription(`Cleared ${messages.size} messages from ${interaction.channel.name}`)
                            .setTimestamp();
                        await interaction.reply({ embeds: [embed] });
                    } catch (error) {
                        await interaction.reply({ 
                            content: 'Failed to clear messages. Make sure I have the proper permissions.', 
                            ephemeral: true 
                        });
                    }
                    break;

                case 'server-info':
                    const guild = interaction.guild;
                    const embed = new EmbedBuilder()
                        .setColor('#0099ff')
                        .setTitle('🛡️ Moderation Admin - Server Info')
                        .addFields(
                            { name: 'Server Name', value: guild.name, inline: true },
                            { name: 'Server ID', value: guild.id, inline: true },
                            { name: 'Owner', value: guild.ownerId, inline: true },
                            { name: 'Member Count', value: guild.memberCount.toString(), inline: true },
                            { name: 'Channel Count', value: guild.channels.cache.size.toString(), inline: true },
                            { name: 'Role Count', value: guild.roles.cache.size.toString(), inline: true },
                            { name: 'Created At', value: guild.createdAt.toDateString(), inline: true },
                            { name: 'Verification Level', value: guild.verificationLevel.toString(), inline: true },
                            { name: 'Boost Level', value: guild.premiumTier.toString(), inline: true }
                        )
                        .setThumbnail(guild.iconURL())
                        .setTimestamp();
                    await interaction.reply({ embeds: [embed] });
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
        const targetUser = message.mentions.users.first();
        const reason = args.slice(2).join(' ') || 'No reason provided';

        if (!action) {
            const helpEmbed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle('🛡️ Moderation Admin Commands')
                .setDescription('Available commands:')
                .addFields(
                    { name: 'force-kick', value: '!moderation-admin force-kick @user [reason]', inline: false },
                    { name: 'force-ban', value: '!moderation-admin force-ban @user [reason]', inline: false },
                    { name: 'unban', value: '!moderation-admin unban @user [reason]', inline: false },
                    { name: 'clear-all', value: '!moderation-admin clear-all', inline: false },
                    { name: 'server-info', value: '!moderation-admin server-info', inline: false }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [helpEmbed] });
            return;
        }

        switch (action) {
            case 'force-kick':
                if (!targetUser) {
                    return message.reply('Usage: !moderation-admin force-kick @user [reason]');
                }
                try {
                    await message.guild.members.kick(targetUser, reason);
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setTitle('🛡️ Moderation Admin - Force Kick')
                        .setDescription(`Forcefully kicked ${targetUser.username}`)
                        .addFields(
                            { name: 'User', value: targetUser.tag, inline: true },
                            { name: 'Reason', value: reason, inline: true }
                        )
                        .setTimestamp();
                    await message.reply({ embeds: [embed] });
                } catch (error) {
                    await message.reply('Failed to kick the user. Make sure I have the proper permissions.');
                }
                break;

            case 'force-ban':
                if (!targetUser) {
                    return message.reply('Usage: !moderation-admin force-ban @user [reason]');
                }
                try {
                    await message.guild.members.ban(targetUser, { reason: reason });
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setTitle('🛡️ Moderation Admin - Force Ban')
                        .setDescription(`Forcefully banned ${targetUser.username}`)
                        .addFields(
                            { name: 'User', value: targetUser.tag, inline: true },
                            { name: 'Reason', value: reason, inline: true }
                        )
                        .setTimestamp();
                    await message.reply({ embeds: [embed] });
                } catch (error) {
                    await message.reply('Failed to ban the user. Make sure I have the proper permissions.');
                }
                break;

            case 'unban':
                if (!targetUser) {
                    return message.reply('Usage: !moderation-admin unban @user [reason]');
                }
                try {
                    await message.guild.members.unban(targetUser, reason);
                    const embed = new EmbedBuilder()
                        .setColor('#00ff00')
                        .setTitle('🛡️ Moderation Admin - Unban')
                        .setDescription(`Unbanned ${targetUser.username}`)
                        .addFields(
                            { name: 'User', value: targetUser.tag, inline: true },
                            { name: 'Reason', value: reason, inline: true }
                        )
                        .setTimestamp();
                    await message.reply({ embeds: [embed] });
                } catch (error) {
                    await message.reply('Failed to unban the user. Make sure I have the proper permissions.');
                }
                break;

            case 'clear-all':
                try {
                    const messages = await message.channel.messages.fetch();
                    await message.channel.bulkDelete(messages);
                    const embed = new EmbedBuilder()
                        .setColor('#ff9900')
                        .setTitle('🛡️ Moderation Admin - Clear All')
                        .setDescription(`Cleared ${messages.size} messages from ${message.channel.name}`)
                        .setTimestamp();
                    await message.reply({ embeds: [embed] });
                } catch (error) {
                    await message.reply('Failed to clear messages. Make sure I have the proper permissions.');
                }
                break;

            case 'server-info':
                const guild = message.guild;
                const embed = new EmbedBuilder()
                    .setColor('#0099ff')
                    .setTitle('🛡️ Moderation Admin - Server Info')
                    .addFields(
                        { name: 'Server Name', value: guild.name, inline: true },
                        { name: 'Server ID', value: guild.id, inline: true },
                        { name: 'Owner', value: guild.ownerId, inline: true },
                        { name: 'Member Count', value: guild.memberCount.toString(), inline: true },
                        { name: 'Channel Count', value: guild.channels.cache.size.toString(), inline: true },
                        { name: 'Role Count', value: guild.roles.cache.size.toString(), inline: true },
                        { name: 'Created At', value: guild.createdAt.toDateString(), inline: true },
                        { name: 'Verification Level', value: guild.verificationLevel.toString(), inline: true },
                        { name: 'Boost Level', value: guild.premiumTier.toString(), inline: true }
                    )
                    .setThumbnail(guild.iconURL())
                    .setTimestamp();
                await message.reply({ embeds: [embed] });
                break;

            default:
                await message.reply('Invalid action! Use: force-kick, force-ban, unban, clear-all, server-info');
        }
    },
    data: new SlashCommandBuilder()
        .setName('moderation-admin')
        .setDescription('Admin commands for moderation management (Owner Only)')
        .addStringOption(option =>
            option.setName('action')
                .setDescription('Action to perform')
                .setRequired(true)
                .addChoices(
                    { name: 'Force Kick', value: 'force-kick' },
                    { name: 'Force Ban', value: 'force-ban' },
                    { name: 'Unban', value: 'unban' },
                    { name: 'Clear All', value: 'clear-all' },
                    { name: 'Server Info', value: 'server-info' }
                ))
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Target user'))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('Reason for action'))
}; 