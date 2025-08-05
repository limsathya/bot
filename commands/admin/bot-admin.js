const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('quick.db');

module.exports = {
    name: 'bot-admin',
    description: 'Comprehensive bot administration commands (Owner Only)',
    aliases: ['botadmin'],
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

            switch (action) {
                case 'status':
                    const statusEmbed = new EmbedBuilder()
                        .setColor('#00ff00')
                        .setTitle('🤖 Bot Admin - Status')
                        .addFields(
                            { name: 'Uptime', value: formatUptime(process.uptime()), inline: true },
                            { name: 'Memory Usage', value: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`, inline: true },
                            { name: 'Node Version', value: process.version, inline: true },
                            { name: 'Platform', value: process.platform, inline: true },
                            { name: 'Guilds', value: interaction.client.guilds.cache.size.toString(), inline: true },
                            { name: 'Users', value: interaction.client.users.cache.size.toString(), inline: true }
                        )
                        .setTimestamp();
                    await interaction.reply({ embeds: [statusEmbed] });
                    break;

                case 'reload':
                    try {
                        // Clear require cache for commands
                        Object.keys(require.cache).forEach(key => {
                            if (key.includes('commands/')) {
                                delete require.cache[key];
                            }
                        });
                        
                        const reloadEmbed = new EmbedBuilder()
                            .setColor('#00ff00')
                            .setTitle('🤖 Bot Admin - Reload')
                            .setDescription('Command cache cleared and reloaded')
                            .setTimestamp();
                        await interaction.reply({ embeds: [reloadEmbed] });
                    } catch (error) {
                        await interaction.reply({ 
                            content: 'Failed to reload commands!', 
                            ephemeral: true 
                        });
                    }
                    break;

                case 'database-clear':
                    try {
                        db.all().forEach(key => {
                            db.delete(key.ID);
                        });
                        
                        const clearEmbed = new EmbedBuilder()
                            .setColor('#ff9900')
                            .setTitle('🤖 Bot Admin - Database Clear')
                            .setDescription('All database data has been cleared')
                            .setTimestamp();
                        await interaction.reply({ embeds: [clearEmbed] });
                    } catch (error) {
                        await interaction.reply({ 
                            content: 'Failed to clear database!', 
                            ephemeral: true 
                        });
                    }
                    break;

                case 'guilds':
                    const guilds = interaction.client.guilds.cache;
                    const guildList = guilds.map(guild => 
                        `**${guild.name}** (${guild.memberCount} members)`
                    ).join('\n');
                    
                    const guildsEmbed = new EmbedBuilder()
                        .setColor('#0099ff')
                        .setTitle('🤖 Bot Admin - Guilds')
                        .setDescription(guildList || 'No guilds found')
                        .addFields(
                            { name: 'Total Guilds', value: guilds.size.toString(), inline: true },
                            { name: 'Total Members', value: guilds.reduce((acc, guild) => acc + guild.memberCount, 0).toString(), inline: true }
                        )
                        .setTimestamp();
                    await interaction.reply({ embeds: [guildsEmbed] });
                    break;

                case 'eval':
                    const code = interaction.options.getString('code');
                    if (!code) {
                        return interaction.reply({ 
                            content: 'Please provide code to evaluate!', 
                            ephemeral: true 
                        });
                    }
                    
                    try {
                        const result = eval(code);
                        const evalEmbed = new EmbedBuilder()
                            .setColor('#00ff00')
                            .setTitle('🤖 Bot Admin - Eval')
                            .addFields(
                                { name: 'Code', value: `\`\`\`js\n${code}\n\`\`\``, inline: false },
                                { name: 'Result', value: `\`\`\`js\n${result}\n\`\`\``, inline: false }
                            )
                            .setTimestamp();
                        await interaction.reply({ embeds: [evalEmbed] });
                    } catch (error) {
                        const errorEmbed = new EmbedBuilder()
                            .setColor('#ff0000')
                            .setTitle('🤖 Bot Admin - Eval Error')
                            .addFields(
                                { name: 'Code', value: `\`\`\`js\n${code}\n\`\`\``, inline: false },
                                { name: 'Error', value: `\`\`\`js\n${error.message}\n\`\`\``, inline: false }
                            )
                            .setTimestamp();
                        await interaction.reply({ embeds: [errorEmbed] });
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

        if (!action) {
            const helpEmbed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle('🤖 Bot Admin Commands')
                .setDescription('Available commands:')
                .addFields(
                    { name: 'status', value: '!bot-admin status', inline: false },
                    { name: 'reload', value: '!bot-admin reload', inline: false },
                    { name: 'database-clear', value: '!bot-admin database-clear', inline: false },
                    { name: 'guilds', value: '!bot-admin guilds', inline: false },
                    { name: 'eval', value: '!bot-admin eval <code>', inline: false }
                )
                .setTimestamp();
            
            await message.reply({ embeds: [helpEmbed] });
            return;
        }

        switch (action) {
            case 'status':
                const statusEmbed = new EmbedBuilder()
                    .setColor('#00ff00')
                    .setTitle('🤖 Bot Admin - Status')
                    .addFields(
                        { name: 'Uptime', value: formatUptime(process.uptime()), inline: true },
                        { name: 'Memory Usage', value: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`, inline: true },
                        { name: 'Node Version', value: process.version, inline: true },
                        { name: 'Platform', value: process.platform, inline: true },
                        { name: 'Guilds', value: message.client.guilds.cache.size.toString(), inline: true },
                        { name: 'Users', value: message.client.users.cache.size.toString(), inline: true }
                    )
                    .setTimestamp();
                await message.reply({ embeds: [statusEmbed] });
                break;

            case 'reload':
                try {
                    // Clear require cache for commands
                    Object.keys(require.cache).forEach(key => {
                        if (key.includes('commands/')) {
                            delete require.cache[key];
                        }
                    });
                    
                    const reloadEmbed = new EmbedBuilder()
                        .setColor('#00ff00')
                        .setTitle('🤖 Bot Admin - Reload')
                        .setDescription('Command cache cleared and reloaded')
                        .setTimestamp();
                    await message.reply({ embeds: [reloadEmbed] });
                } catch (error) {
                    await message.reply('Failed to reload commands!');
                }
                break;

            case 'database-clear':
                try {
                    db.all().forEach(key => {
                        db.delete(key.ID);
                    });
                    
                    const clearEmbed = new EmbedBuilder()
                        .setColor('#ff9900')
                        .setTitle('🤖 Bot Admin - Database Clear')
                        .setDescription('All database data has been cleared')
                        .setTimestamp();
                    await message.reply({ embeds: [clearEmbed] });
                } catch (error) {
                    await message.reply('Failed to clear database!');
                }
                break;

            case 'guilds':
                const guilds = message.client.guilds.cache;
                const guildList = guilds.map(guild => 
                    `**${guild.name}** (${guild.memberCount} members)`
                ).join('\n');
                
                const guildsEmbed = new EmbedBuilder()
                    .setColor('#0099ff')
                    .setTitle('🤖 Bot Admin - Guilds')
                    .setDescription(guildList || 'No guilds found')
                    .addFields(
                        { name: 'Total Guilds', value: guilds.size.toString(), inline: true },
                        { name: 'Total Members', value: guilds.reduce((acc, guild) => acc + guild.memberCount, 0).toString(), inline: true }
                    )
                    .setTimestamp();
                await message.reply({ embeds: [guildsEmbed] });
                break;

            case 'eval':
                const code = args.slice(1).join(' ');
                if (!code) {
                    return message.reply('Usage: !bot-admin eval <code>');
                }
                
                try {
                    const result = eval(code);
                    const evalEmbed = new EmbedBuilder()
                        .setColor('#00ff00')
                        .setTitle('🤖 Bot Admin - Eval')
                        .addFields(
                            { name: 'Code', value: `\`\`\`js\n${code}\n\`\`\``, inline: false },
                            { name: 'Result', value: `\`\`\`js\n${result}\n\`\`\``, inline: false }
                        )
                        .setTimestamp();
                    await message.reply({ embeds: [evalEmbed] });
                } catch (error) {
                    const errorEmbed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setTitle('🤖 Bot Admin - Eval Error')
                        .addFields(
                            { name: 'Code', value: `\`\`\`js\n${code}\n\`\`\``, inline: false },
                            { name: 'Error', value: `\`\`\`js\n${error.message}\n\`\`\``, inline: false }
                        )
                        .setTimestamp();
                    await message.reply({ embeds: [errorEmbed] });
                }
                break;

            default:
                await message.reply('Invalid action! Use: status, reload, database-clear, guilds, eval');
        }
    },
    data: new SlashCommandBuilder()
        .setName('bot-admin')
        .setDescription('Comprehensive bot administration commands (Owner Only)')
        .addStringOption(option =>
            option.setName('action')
                .setDescription('Action to perform')
                .setRequired(true)
                .addChoices(
                    { name: 'Status', value: 'status' },
                    { name: 'Reload', value: 'reload' },
                    { name: 'Database Clear', value: 'database-clear' },
                    { name: 'Guilds', value: 'guilds' },
                    { name: 'Eval', value: 'eval' }
                ))
        .addStringOption(option =>
            option.setName('code')
                .setDescription('Code to evaluate (for eval action)'))
};

function formatUptime(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    return `${days}d ${hours}h ${minutes}m ${secs}s`;
} 