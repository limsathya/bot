const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('quick.db');

module.exports = {
    name: 'buy',
    description: 'Buy items from the shop',
    aliases: ['purchase'],
    async execute(interaction, args) {
        const items = {
            laptop: { name: '💻 Laptop', price: 1000, description: 'Increases work earnings by 50%' },
            car: { name: '🚗 Car', price: 5000, description: 'Increases work earnings by 100%' },
            house: { name: '🏠 House', price: 25000, description: 'Increases daily reward by 200%' },
            business: { name: '🏢 Business', price: 100000, description: 'Increases all earnings by 150%' },
            yacht: { name: '🛥️ Yacht', price: 500000, description: 'Increases all earnings by 300%' },
            island: { name: '🏝️ Private Island', price: 1000000, description: 'Increases all earnings by 500%' }
        };

        // Handle slash command
        if (interaction.isCommand()) {
            const itemName = interaction.options.getString('item').toLowerCase();
            const user = interaction.user;

            if (!items[itemName]) {
                return interaction.reply({ 
                    content: 'That item does not exist! Use `/shop` to see available items.', 
                    ephemeral: true 
                });
            }

            const item = items[itemName];
            const userBalance = db.get(`balance_${user.id}`) || 0;
            const userItems = db.get(`items_${user.id}`) || [];

            if (userItems.includes(itemName)) {
                return interaction.reply({ 
                    content: `You already own a ${item.name}!`, 
                    ephemeral: true 
                });
            }

            if (userBalance < item.price) {
                return interaction.reply({ 
                    content: `You don't have enough money! You need $${item.price.toLocaleString()} but you have $${userBalance.toLocaleString()}.`, 
                    ephemeral: true 
                });
            }

            db.set(`balance_${user.id}`, userBalance - item.price);
            db.push(`items_${user.id}`, itemName);

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('🛒 Purchase Successful!')
                .setDescription(`You bought a ${item.name} for $${item.price.toLocaleString()}!`)
                .addFields(
                    { name: '💰 New Balance', value: `$${(userBalance - item.price).toLocaleString()}`, inline: true },
                    { name: '📦 Item', value: item.name, inline: true },
                    { name: '📝 Effect', value: item.description, inline: false }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
            return;
        }

        // Handle message command
        const message = interaction;
        const itemName = args[0]?.toLowerCase();
        const user = message.author;

        if (!itemName) {
            return message.reply('Please specify an item to buy! Use `!shop` to see available items.');
        }

        if (!items[itemName]) {
            return message.reply('That item does not exist! Use `!shop` to see available items.');
        }

        const item = items[itemName];
        const userBalance = db.get(`balance_${user.id}`) || 0;
        const userItems = db.get(`items_${user.id}`) || [];

        if (userItems.includes(itemName)) {
            return message.reply(`You already own a ${item.name}!`);
        }

        if (userBalance < item.price) {
            return message.reply(`You don't have enough money! You need $${item.price.toLocaleString()} but you have $${userBalance.toLocaleString()}.`);
        }

        db.set(`balance_${user.id}`, userBalance - item.price);
        db.push(`items_${user.id}`, itemName);

        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('🛒 Purchase Successful!')
            .setDescription(`You bought a ${item.name} for $${item.price.toLocaleString()}!`)
            .addFields(
                { name: '💰 New Balance', value: `$${(userBalance - item.price).toLocaleString()}`, inline: true },
                { name: '📦 Item', value: item.name, inline: true },
                { name: '📝 Effect', value: item.description, inline: false }
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('buy')
        .setDescription('Buy items from the shop')
        .addStringOption(option =>
            option.setName('item')
                .setDescription('Item to buy')
                .setRequired(true)
                .addChoices(
                    { name: '💻 Laptop', value: 'laptop' },
                    { name: '🚗 Car', value: 'car' },
                    { name: '🏠 House', value: 'house' },
                    { name: '🏢 Business', value: 'business' },
                    { name: '🛥️ Yacht', value: 'yacht' },
                    { name: '🏝️ Private Island', value: 'island' }
                ))
}; 