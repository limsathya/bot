const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('quick.db');

module.exports = {
    name: 'economy-admin',
    description: 'Admin commands for economy management (Owner Only)',
    aliases: ['econadmin'],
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
            const amount = interaction.options.getInteger('amount');

            switch (action) {
                case 'add':
                    if (!user || !amount) {
                        return interaction.reply({ 
                            content: 'Please provide both user and amount!', 
                            ephemeral: true 
                        });
                    }
                    const currentBalance = db.get(`balance_${user.id}`) || 0;
                    db.set(`balance_${user.id}`, currentBalance + amount);
                    
                    const addEmbed = new EmbedBuilder()
                        .setColor('#00ff00')
                        .setTitle('💰 Economy Admin - Add Money')
                        .setDescription(`Added **$${amount.toLocaleString()}** to ${user.username}`)
                        .addFields(
                            { name: 'New Balance', value: `$${(currentBalance + amount).toLocaleString()}`, inline: true },
                            { name: 'Amount Added', value: `$${amount.toLocaleString()}`, inline: true }
                        )
                        .setTimestamp();
                    
                    await interaction.reply({ embeds: [addEmbed] });
                    break;

                case 'remove':
                    if (!user || !amount) {
                        return interaction.reply({ 
                            content: 'Please provide both user and amount!', 
                            ephemeral: true 
                        });
                    }
                    const currentBalance2 = db.get(`balance_${user.id}`) || 0;
                    const newBalance = Math.max(0, currentBalance2 - amount);
                    db.set(`balance_${user.id}`, newBalance);
                    
                    const removeEmbed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setTitle('💰 Economy Admin - Remove Money')
                        .setDescription(`Removed **$${amount.toLocaleString()}** from ${user.username}`)
                        .addFields(
                            { name: 'New Balance', value: `$${newBalance.toLocaleString()}`, inline: true },
                            { name: 'Amount Removed', value: `$${amount.toLocaleString()}`, inline: true }
                        )
                        .setTimestamp();
                    
                    await interaction.reply({ embeds: [removeEmbed] });
                    break;

                case 'set':
                    if (!user || !amount) {
                        return interaction.reply({ 
                            content: 'Please provide both user and amount!', 
                            ephemeral: true 
                        });
                    }
                    db.set(`balance_${user.id}`, amount);
                    
                    const setEmbed = new EmbedBuilder()
                        .setColor('#0099ff')
                        .setTitle('💰 Economy Admin - Set Money')
                        .setDescription(`Set ${user.username}'s balance to **$${amount.toLocaleString()}**`)
                        .addFields(
                            { name: 'New Balance', value: `$${amount.toLocaleString()}`, inline: true }
                        )
                        .setTimestamp();
                    
                    await interaction.reply({ embeds: [setEmbed] });
                    break;

                case 'reset':
                    if (!user) {
                        return interaction.reply({ 
                            content: 'Please provide a user!', 
                            ephemeral: true 
                        });
                    }
                    db.delete(`balance_${user.id}`);
                    db.delete(`bank_${user.id}`);
                    db.delete(`items_${user.id}`);
                    db.delete(`lastDaily_${user.id}`);
                    db.delete(`lastWork_${user.id}`);
                    
                    const resetEmbed = new EmbedBuilder()
                        .setColor('#ff9900')
                        .setTitle('💰 Economy Admin - Reset User')
                        .setDescription(`Reset all economy data for ${user.username}`)
                        .addFields(
                            { name: 'Reset Items', value: 'Balance, Bank, Items, Cooldowns', inline: false }
                        )
                        .setTimestamp();
                    
                    await interaction.reply({ embeds: [resetEmbed] });
                    break;

                case 'leaderboard':
                    const allUsers = db.all().filter(key => key.ID.startsWith('balance_'));
                    const sortedUsers = allUsers
                        .map(user => ({
                            id: user.ID.replace('balance_', ''),
                            balance: user.data
                        }))
                        .sort((a, b) => b.balance - a.balance)
                        .slice(0, 10);
                    
                    const leaderboardEmbed = new EmbedBuilder()
                        .setColor('#ffd700')
                        .setTitle('💰 Economy Leaderboard')
                        .setDescription('Top 10 richest users')
                        .addFields(
                            sortedUsers.map((user, index) => ({
                                name: `#${index + 1} ${user.id}`,
                                value: `$${user.balance.toLocaleString()}`,
                                inline: true
                            }))
                        )
                        .setTimestamp();
                    
                    await interaction.reply({ embeds: [leaderboardEmbed] });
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
        const amount = parseInt(args[2]);

        if (!action) {
            const helpEmbed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle('💰 Economy Admin Commands')
                .setDescription('Available commands:')
                .addFields(
                    { name: 'add', value: '!economy-admin add @user amount', inline: false },
                    { name: 'remove', value: '!economy-admin remove @user amount', inline: false },
                    { name: 'set', value: '!economy-admin set @user amount', inline: false },
                    { name: 'reset', value: '!economy-admin reset @user', inline: false },
                    { name: 'leaderboard', value: '!economy-admin leaderboard', inline: false }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [helpEmbed] });
            return;
        }

        switch (action) {
            case 'add':
                if (!targetUser || !amount) {
                    return message.reply('Usage: !economy-admin add @user amount');
                }
                const currentBalance = db.get(`balance_${targetUser.id}`) || 0;
                db.set(`balance_${targetUser.id}`, currentBalance + amount);
                
                const addEmbed = new EmbedBuilder()
                    .setColor('#00ff00')
                    .setTitle('💰 Economy Admin - Add Money')
                    .setDescription(`Added **$${amount.toLocaleString()}** to ${targetUser.username}`)
                    .addFields(
                        { name: 'New Balance', value: `$${(currentBalance + amount).toLocaleString()}`, inline: true },
                        { name: 'Amount Added', value: `$${amount.toLocaleString()}`, inline: true }
                    )
                    .setTimestamp();
                
                await message.reply({ embeds: [addEmbed] });
                break;

            case 'remove':
                if (!targetUser || !amount) {
                    return message.reply('Usage: !economy-admin remove @user amount');
                }
                const currentBalance2 = db.get(`balance_${targetUser.id}`) || 0;
                const newBalance = Math.max(0, currentBalance2 - amount);
                db.set(`balance_${targetUser.id}`, newBalance);
                
                const removeEmbed = new EmbedBuilder()
                    .setColor('#ff0000')
                    .setTitle('💰 Economy Admin - Remove Money')
                    .setDescription(`Removed **$${amount.toLocaleString()}** from ${targetUser.username}`)
                    .addFields(
                        { name: 'New Balance', value: `$${newBalance.toLocaleString()}`, inline: true },
                        { name: 'Amount Removed', value: `$${amount.toLocaleString()}`, inline: true }
                    )
                    .setTimestamp();
                
                await message.reply({ embeds: [removeEmbed] });
                break;

            case 'set':
                if (!targetUser || !amount) {
                    return message.reply('Usage: !economy-admin set @user amount');
                }
                db.set(`balance_${targetUser.id}`, amount);
                
                const setEmbed = new EmbedBuilder()
                    .setColor('#0099ff')
                    .setTitle('💰 Economy Admin - Set Money')
                    .setDescription(`Set ${targetUser.username}'s balance to **$${amount.toLocaleString()}**`)
                    .addFields(
                        { name: 'New Balance', value: `$${amount.toLocaleString()}`, inline: true }
                    )
                    .setTimestamp();
                
                await message.reply({ embeds: [setEmbed] });
                break;

            case 'reset':
                if (!targetUser) {
                    return message.reply('Usage: !economy-admin reset @user');
                }
                db.delete(`balance_${targetUser.id}`);
                db.delete(`bank_${targetUser.id}`);
                db.delete(`items_${targetUser.id}`);
                db.delete(`lastDaily_${targetUser.id}`);
                db.delete(`lastWork_${targetUser.id}`);
                
                const resetEmbed = new EmbedBuilder()
                    .setColor('#ff9900')
                    .setTitle('💰 Economy Admin - Reset User')
                    .setDescription(`Reset all economy data for ${targetUser.username}`)
                    .addFields(
                        { name: 'Reset Items', value: 'Balance, Bank, Items, Cooldowns', inline: false }
                    )
                    .setTimestamp();
                
                await message.reply({ embeds: [resetEmbed] });
                break;

            case 'leaderboard':
                const allUsers = db.all().filter(key => key.ID.startsWith('balance_'));
                const sortedUsers = allUsers
                    .map(user => ({
                        id: user.ID.replace('balance_', ''),
                        balance: user.data
                    }))
                    .sort((a, b) => b.balance - a.balance)
                    .slice(0, 10);
                
                const leaderboardEmbed = new EmbedBuilder()
                    .setColor('#ffd700')
                    .setTitle('💰 Economy Leaderboard')
                    .setDescription('Top 10 richest users')
                    .addFields(
                        sortedUsers.map((user, index) => ({
                            name: `#${index + 1} ${user.id}`,
                            value: `$${user.balance.toLocaleString()}`,
                            inline: true
                        }))
                    )
                    .setTimestamp();
                
                await message.reply({ embeds: [leaderboardEmbed] });
                break;

            default:
                await message.reply('Invalid action! Use: add, remove, set, reset, leaderboard');
        }
    },
    data: new SlashCommandBuilder()
        .setName('economy-admin')
        .setDescription('Admin commands for economy management (Owner Only)')
        .addStringOption(option =>
            option.setName('action')
                .setDescription('Action to perform')
                .setRequired(true)
                .addChoices(
                    { name: 'Add Money', value: 'add' },
                    { name: 'Remove Money', value: 'remove' },
                    { name: 'Set Money', value: 'set' },
                    { name: 'Reset User', value: 'reset' },
                    { name: 'Leaderboard', value: 'leaderboard' }
                ))
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Target user'))
        .addIntegerOption(option =>
            option.setName('amount')
                .setDescription('Amount of money')
                .setMinValue(0))
}; 