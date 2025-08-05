const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('quick.db');

module.exports = {
    name: 'dice',
    description: 'Roll dice to win money',
    aliases: ['roll'],
    async execute(interaction, args) {
        // Handle slash command
        if (interaction.isCommand()) {
            const user = interaction.user;
            const bet = interaction.options.getInteger('bet');
            const guess = interaction.options.getInteger('guess');

            if (bet < 10) {
                return interaction.reply({ 
                    content: 'Minimum bet is $10!', 
                    ephemeral: true 
                });
            }

            if (guess < 1 || guess > 6) {
                return interaction.reply({ 
                    content: 'Guess must be between 1 and 6!', 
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

            const result = Math.floor(Math.random() * 6) + 1;
            const won = guess === result;
            const winnings = won ? bet * 4 : 0; // 4x payout for correct guess
            const newBalance = userBalance - bet + winnings;
            
            db.set(`balance_${user.id}`, newBalance);

            const embed = new EmbedBuilder()
                .setColor(won ? '#00ff00' : '#ff0000')
                .setTitle('🎲 Dice Roll')
                .setDescription(`**Rolled: ${result}**`)
                .addFields(
                    { name: 'Your Guess', value: guess.toString(), inline: true },
                    { name: 'Result', value: result.toString(), inline: true },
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
        const guess = parseInt(args[1]);

        if (!bet || bet < 10) {
            return message.reply('Usage: !dice <bet> <guess 1-6> (minimum $10)');
        }

        if (!guess || guess < 1 || guess > 6) {
            return message.reply('Guess must be between 1 and 6!');
        }

        const userBalance = db.get(`balance_${user.id}`) || 0;
        if (userBalance < bet) {
            return message.reply('You don\'t have enough money for that bet!');
        }

        const result = Math.floor(Math.random() * 6) + 1;
        const won = guess === result;
        const winnings = won ? bet * 4 : 0; // 4x payout for correct guess
        const newBalance = userBalance - bet + winnings;
        
        db.set(`balance_${user.id}`, newBalance);

        const embed = new EmbedBuilder()
            .setColor(won ? '#00ff00' : '#ff0000')
            .setTitle('🎲 Dice Roll')
            .setDescription(`**Rolled: ${result}**`)
            .addFields(
                { name: 'Your Guess', value: guess.toString(), inline: true },
                { name: 'Result', value: result.toString(), inline: true },
                { name: 'Bet', value: `$${bet.toLocaleString()}`, inline: true },
                { name: 'Winnings', value: `$${winnings.toLocaleString()}`, inline: true },
                { name: 'New Balance', value: `$${newBalance.toLocaleString()}`, inline: true },
                { name: 'Profit/Loss', value: `$${(winnings - bet).toLocaleString()}`, inline: true }
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('dice')
        .setDescription('Roll dice to win money')
        .addIntegerOption(option =>
            option.setName('bet')
                .setDescription('Amount to bet (minimum $10)')
                .setRequired(true)
                .setMinValue(10))
        .addIntegerOption(option =>
            option.setName('guess')
                .setDescription('Guess the dice roll (1-6)')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(6))
}; 