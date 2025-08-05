const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('quick.db');

module.exports = {
    name: 'transfer',
    description: 'Transfer money to another user',
    aliases: ['pay', 'give'],
    async execute(interaction, args) {
        // Handle slash command
        if (interaction.isCommand()) {
            const targetUser = interaction.options.getUser('user');
            const amount = interaction.options.getInteger('amount');

            if (amount <= 0) {
                return interaction.reply({ content: 'Please provide a valid amount greater than 0!', ephemeral: true });
            }

            if (targetUser.id === interaction.user.id) {
                return interaction.reply({ content: 'You cannot transfer money to yourself!', ephemeral: true });
            }

            const senderBalance = db.get(`balance_${interaction.user.id}`) || 0;
            if (senderBalance < amount) {
                return interaction.reply({ content: 'You don\'t have enough money!', ephemeral: true });
            }

            const targetBalance = db.get(`balance_${targetUser.id}`) || 0;

            db.set(`balance_${interaction.user.id}`, senderBalance - amount);
            db.set(`balance_${targetUser.id}`, targetBalance + amount);

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('Transfer Successful!')
                .setDescription(`Successfully transferred **$${amount.toLocaleString()}** to ${targetUser.username}`)
                .addFields(
                    { name: '💰 Your New Balance', value: `$${(senderBalance - amount).toLocaleString()}`, inline: true },
                    { name: `${targetUser.username}'s New Balance`, value: `$${(targetBalance + amount).toLocaleString()}`, inline: true }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
            return;
        }

        // Handle message command
        const message = interaction;
        const targetUser = message.mentions.users.first();
        const amount = parseInt(args[1]);

        if (!targetUser) {
            return message.reply('Please mention a user to transfer money to!');
        }

        if (!amount || amount <= 0) {
            return message.reply('Please provide a valid amount greater than 0!');
        }

        if (targetUser.id === message.author.id) {
            return message.reply('You cannot transfer money to yourself!');
        }

        const senderBalance = db.get(`balance_${message.author.id}`) || 0;
        if (senderBalance < amount) {
            return message.reply('You don\'t have enough money!');
        }

        const targetBalance = db.get(`balance_${targetUser.id}`) || 0;

        db.set(`balance_${message.author.id}`, senderBalance - amount);
        db.set(`balance_${targetUser.id}`, targetBalance + amount);

        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('Transfer Successful!')
            .setDescription(`Successfully transferred **$${amount.toLocaleString()}** to ${targetUser.username}`)
            .addFields(
                { name: '💰 Your New Balance', value: `$${(senderBalance - amount).toLocaleString()}`, inline: true },
                { name: `${targetUser.username}'s New Balance`, value: `$${(targetBalance + amount).toLocaleString()}`, inline: true }
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('transfer')
        .setDescription('Transfer money to another user')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('User to transfer money to')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('amount')
                .setDescription('Amount to transfer')
                .setRequired(true)
                .setMinValue(1))
}; 
