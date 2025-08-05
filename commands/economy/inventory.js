const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('quick.db');

module.exports = {
    name: 'inventory',
    description: 'View your inventory and owned items',
    aliases: ['inv', 'items'],
    async execute(interaction, args) {
        const items = {
            laptop: { name: '💻 Laptop', description: 'Increases work earnings by 50%' },
            car: { name: '🚗 Car', description: 'Increases work earnings by 100%' },
            house: { name: '🏠 House', description: 'Increases daily reward by 200%' },
            business: { name: '🏢 Business', description: 'Increases all earnings by 150%' },
            yacht: { name: '🛥️ Yacht', description: 'Increases all earnings by 300%' },
            island: { name: '🏝️ Private Island', description: 'Increases all earnings by 500%' }
        };

        // Handle slash command
        if (interaction.isCommand()) {
            const user = interaction.options.getUser('user') || interaction.user;
            const userItems = db.get(`items_${user.id}`) || [];

            if (userItems.length === 0) {
                const embed = new EmbedBuilder()
                    .setColor('#ff9900')
                    .setTitle('📦 Inventory')
                    .setDescription(`${user.username} doesn't own any items yet!`)
                    .setTimestamp();

                await interaction.reply({ embeds: [embed] });
                return;
            }

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle(`📦 ${user.username}'s Inventory`)
                .setDescription(`**${userItems.length}** items owned`)
                .addFields(
                    userItems.map(itemId => ({
                        name: items[itemId].name,
                        value: items[itemId].description,
                        inline: true
                    }))
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
            return;
        }

        // Handle message command
        const message = interaction;
        const user = message.mentions.users.first() || message.author;
        const userItems = db.get(`items_${user.id}`) || [];

        if (userItems.length === 0) {
            const embed = new EmbedBuilder()
                .setColor('#ff9900')
                .setTitle('📦 Inventory')
                .setDescription(`${user.username} doesn't own any items yet!`)
                .setTimestamp();

            await message.reply({ embeds: [embed] });
            return;
        }

        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle(`📦 ${user.username}'s Inventory`)
            .setDescription(`**${userItems.length}** items owned`)
            .addFields(
                userItems.map(itemId => ({
                    name: items[itemId].name,
                    value: items[itemId].description,
                    inline: true
                }))
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('inventory')
        .setDescription('View your inventory and owned items')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('User to check inventory for'))
}; 