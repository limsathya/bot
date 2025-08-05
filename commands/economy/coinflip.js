const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('quick.db');

module.exports = {
    name: 'coinflip',
    description: 'Flip a coin to win money',
    aliases: ['flip', 'cf'],
    async execute(interaction, args) {
        // Handle slash command
        if (interaction.isCommand()) {
            const user = interaction.user;
            const bet = interaction.options.getInteger('bet');
            const choice = interaction.options.getString('choice');

            if (bet < 10) {
                return interaction.reply({ 
                    content: 'Minimum bet is $10!', 
                    ephemeral: true 
                });
            }

            const userBalance = db.get(`balance_${user.id}`) || 0;
            if (userBalance < bet) {
                return interaction.reply({ 
                    content: 'You don\'t have enough money for that bet!', 
                    ephemeral: true 
                });
            }

            const result = Math.random() < 0.5 ? 'heads' : 'tails';
            const won = choice === result;
            const winnings = won ? bet : 0;
            const newBalance = userBalance - bet + winnings;
            
            db.set(`balance_${user.id}`, newBalance);

            const embed = new EmbedBuilder()
                .setColor(won ? '#00ff00' : '#ff0000')
                .setTitle('🪙 Coin Flip')
                .setDescription(`**${result.toUpperCase()}**`)
                .addFields(
                    { name: 'Your Choice', value: choice.toUpperCase(), inline: true },
                    { name: 'Result', value: result.toUpperCase(), inline: true },
                    { name: 'Bet', value: `$${bet.toLocaleString()}`, inline: true },
                    { name: 'Winnings', value: `$${winnings.toLocaleString()}`, inline: true },
                    { name: 'New Balance', value: `$${newBalance.toLocaleString()}`, inline: true },
                    { name: 'Profit/Loss', value: `$${(winnings - bet).toLocaleString()}`, inline: true }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
            return;
        }

        // Handle message command
        const message = interaction;
        const user = message.author;
        const bet = parseInt(args[0]);
        const choice = args[1]?.toLowerCase();

        if (!bet || bet < 10) {
            return message.reply('Usage: !coinflip <bet> <heads/tails> (minimum $10)');
        }

        if (!choice || !['heads', 'tails'].includes(choice)) {
            return message.reply('Please choose either "heads" or "tails"!');
        }

        const userBalance = db.get(`balance_${user.id}`) || 0;
        if (userBalance < bet) {
            return message.reply('You don\'t have enough money for that bet!');
        }

        const result = Math.random() < 0.5 ? 'heads' : 'tails';
        const won = choice === result;
        const winnings = won ? bet : 0;
        const newBalance = userBalance - bet + winnings;
        
        db.set(`balance_${user.id}`, newBalance);

        const embed = new EmbedBuilder()
            .setColor(won ? '#00ff00' : '#ff0000')
            .setTitle('🪙 Coin Flip')
            .setDescription(`**${result.toUpperCase()}**`)
            .addFields(
                { name: 'Your Choice', value: choice.toUpperCase(), inline: true },
                { name: 'Result', value: result.toUpperCase(), inline: true },
                { name: 'Bet', value: `$${bet.toLocaleString()}`, inline: true },
                { name: 'Winnings', value: `$${winnings.toLocaleString()}`, inline: true },
                { name: 'New Balance', value: `$${newBalance.toLocaleString()}`, inline: true },
                { name: 'Profit/Loss', value: `$${(winnings - bet).toLocaleString()}`, inline: true }
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('coinflip')
        .setDescription('Flip a coin to win money')
        .addIntegerOption(option =>
            option.setName('bet')
                .setDescription('Amount to bet (minimum $10)')
                .setRequired(true)
                .setMinValue(10))
        .addStringOption(option =>
            option.setName('choice')
                .setDescription('Choose heads or tails')
                .setRequired(true)
                .addChoices(
                    { name: 'Heads', value: 'heads' },
                    { name: 'Tails', value: 'tails' }
                ))
}; 