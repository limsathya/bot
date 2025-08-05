const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const db = require('quick.db');

module.exports = {
    name: 'shop',
    description: 'View the shop and buy items',
    aliases: ['store'],
    async execute(interaction, args) {
        const items = [
            { id: 'laptop', name: '💻 Laptop', price: 1000, description: 'Increases work earnings by 50%' },
            { id: 'car', name: '🚗 Car', price: 5000, description: 'Increases work earnings by 100%' },
            { id: 'house', name: '🏠 House', price: 25000, description: 'Increases daily reward by 200%' },
            { id: 'business', name: '🏢 Business', price: 100000, description: 'Increases all earnings by 150%' },
            { id: 'yacht', name: '🛥️ Yacht', price: 500000, description: 'Increases all earnings by 300%' },
            { id: 'island', name: '🏝️ Private Island', price: 1000000, description: 'Increases all earnings by 500%' }
        ];

        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('🛒 Shop')
            .setDescription('Welcome to the shop! Use `/buy <item>` to purchase items.')
            .addFields(
                items.map(item => ({
                    name: `${item.name} - $${item.price.toLocaleString()}`,
                    value: item.description,
                    inline: false
                }))
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('shop')
        .setDescription('View the shop and buy items')
}; 