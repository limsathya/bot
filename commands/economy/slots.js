const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('quick.db');

module.exports = {
    name: 'slots',
    description: 'Play slots to win money',
    aliases: ['slot'],
    async execute(interaction, args) {
        // Handle slash command
        if (interaction.isCommand()) {
            const user = interaction.user;
            const bet = interaction.options.getInteger('bet');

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

            const symbols = ['🍎', '🍊', '🍇', '🍒', '💎', '7️⃣', '🎰', '⭐'];
            const reels = [];
            
            for (let i = 0; i < 3; i++) {
                reels.push(symbols[Math.floor(Math.random() * symbols.length)]);
            }

            let multiplier = 0;
            let winMessage = '';

            // Check for wins
            if (reels[0] === reels[1] && reels[1] === reels[2]) {
                // Three of a kind
                switch (reels[0]) {
                    case '7️⃣': multiplier = 50; winMessage = '🎉 JACKPOT! Triple 7s! 🎉'; break;
                    case '💎': multiplier = 25; winMessage = '💎 Triple Diamonds! 💎'; break;
                    case '🎰': multiplier = 20; winMessage = '🎰 Triple Slot Machines! 🎰'; break;
                    case '⭐': multiplier = 15; winMessage = '⭐ Triple Stars! ⭐'; break;
                    case '🍒': multiplier = 10; winMessage = '🍒 Triple Cherries! 🍒'; break;
                    case '🍇': multiplier = 8; winMessage = '🍇 Triple Grapes! 🍇'; break;
                    case '🍊': multiplier = 6; winMessage = '🍊 Triple Oranges! 🍊'; break;
                    case '🍎': multiplier = 4; winMessage = '🍎 Triple Apples! 🍎'; break;
                }
            } else if (reels[0] === reels[1] || reels[1] === reels[2] || reels[0] === reels[2]) {
                // Two of a kind
                multiplier = 2;
                winMessage = '🎯 Two of a kind!';
            }

            const winnings = bet * multiplier;
            const newBalance = userBalance - bet + winnings;
            
            db.set(`balance_${user.id}`, newBalance);

            const embed = new EmbedBuilder()
                .setColor(multiplier > 0 ? '#00ff00' : '#ff0000')
                .setTitle('🎰 Slots')
                .setDescription(`**${reels.join(' | ')}**`)
                .addFields(
                    { name: 'Bet', value: `$${bet.toLocaleString()}`, inline: true },
                    { name: 'Result', value: multiplier > 0 ? winMessage : 'No win', inline: true },
                    { name: 'Multiplier', value: `${multiplier}x`, inline: true },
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

        if (!bet || bet < 10) {
            return message.reply('Usage: !slots <bet> (minimum $10)');
        }

        const userBalance = db.get(`balance_${user.id}`) || 0;
        if (userBalance < bet) {
            return message.reply('You don\'t have enough money for that bet!');
        }

        const symbols = ['🍎', '🍊', '🍇', '🍒', '💎', '7️⃣', '🎰', '⭐'];
        const reels = [];
        
        for (let i = 0; i < 3; i++) {
            reels.push(symbols[Math.floor(Math.random() * symbols.length)]);
        }

        let multiplier = 0;
        let winMessage = '';

        // Check for wins
        if (reels[0] === reels[1] && reels[1] === reels[2]) {
            // Three of a kind
            switch (reels[0]) {
                case '7️⃣': multiplier = 50; winMessage = '🎉 JACKPOT! Triple 7s! 🎉'; break;
                case '💎': multiplier = 25; winMessage = '💎 Triple Diamonds! 💎'; break;
                case '🎰': multiplier = 20; winMessage = '🎰 Triple Slot Machines! 🎰'; break;
                case '⭐': multiplier = 15; winMessage = '⭐ Triple Stars! ⭐'; break;
                case '🍒': multiplier = 10; winMessage = '🍒 Triple Cherries! 🍒'; break;
                case '🍇': multiplier = 8; winMessage = '🍇 Triple Grapes! 🍇'; break;
                case '🍊': multiplier = 6; winMessage = '🍊 Triple Oranges! 🍊'; break;
                case '🍎': multiplier = 4; winMessage = '🍎 Triple Apples! 🍎'; break;
            }
        } else if (reels[0] === reels[1] || reels[1] === reels[2] || reels[0] === reels[2]) {
            // Two of a kind
            multiplier = 2;
            winMessage = '🎯 Two of a kind!';
        }

        const winnings = bet * multiplier;
        const newBalance = userBalance - bet + winnings;
        
        db.set(`balance_${user.id}`, newBalance);

        const embed = new EmbedBuilder()
            .setColor(multiplier > 0 ? '#00ff00' : '#ff0000')
            .setTitle('🎰 Slots')
            .setDescription(`**${reels.join(' | ')}**`)
            .addFields(
                { name: 'Bet', value: `$${bet.toLocaleString()}`, inline: true },
                { name: 'Result', value: multiplier > 0 ? winMessage : 'No win', inline: true },
                { name: 'Multiplier', value: `${multiplier}x`, inline: true },
                { name: 'Winnings', value: `$${winnings.toLocaleString()}`, inline: true },
                { name: 'New Balance', value: `$${newBalance.toLocaleString()}`, inline: true },
                { name: 'Profit/Loss', value: `$${(winnings - bet).toLocaleString()}`, inline: true }
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('slots')
        .setDescription('Play slots to win money')
        .addIntegerOption(option =>
            option.setName('bet')
                .setDescription('Amount to bet (minimum $10)')
                .setRequired(true)
                .setMinValue(10))
}; 