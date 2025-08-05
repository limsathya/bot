const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'casino',
    description: 'View casino games and rules',
    aliases: ['games'],
    async execute(interaction, args) {
        const embed = new EmbedBuilder()
            .setColor('#ffd700')
            .setTitle('🎰 Casino Games')
            .setDescription('Welcome to the casino! Here are all available games:')
            .addFields(
                { 
                    name: '🎰 Slots', 
                    value: '`!slots <bet>` - Spin the slots!\n**Payouts:**\n• Triple 7s: 50x\n• Triple Diamonds: 25x\n• Triple Slot Machines: 20x\n• Triple Stars: 15x\n• Triple Cherries: 10x\n• Triple Grapes: 8x\n• Triple Oranges: 6x\n• Triple Apples: 4x\n• Two of a kind: 2x\n**Min bet:** $10', 
                    inline: false 
                },
                { 
                    name: '🪙 Coin Flip', 
                    value: '`!coinflip <bet> <heads/tails>` - Flip a coin!\n**Payout:** 1x (double your bet)\n**Min bet:** $10', 
                    inline: false 
                },
                { 
                    name: '🎲 Dice', 
                    value: '`!dice <bet> <guess 1-6>` - Roll the dice!\n**Payout:** 4x for correct guess\n**Min bet:** $10', 
                    inline: false 
                },
                { 
                    name: '🃏 Blackjack', 
                    value: '`!blackjack <bet>` - Play blackjack!\n**Rules:**\n• Get as close to 21 as possible\n• Use `!hit` to draw a card\n• Use `!stand` to end your turn\n• Blackjack pays 2.5x\n• Win pays 2x\n• Tie returns your bet\n**Min bet:** $10', 
                    inline: false 
                }
            )
            .addFields(
                { 
                    name: '💰 Tips', 
                    value: '• Start with small bets to learn the games\n• Blackjack has the best odds for skilled players\n• Slots are pure luck but can have big payouts\n• Never bet more than you can afford to lose!', 
                    inline: false 
                },
                { 
                    name: '📊 Statistics', 
                    value: 'Track your gambling stats with economy commands:\n• `!balance` - Check your money\n• `!daily` - Get free money daily\n• `!work` - Earn money to gamble with', 
                    inline: false 
                }
            )
            .setFooter({ text: 'Good luck and have fun! 🍀' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('casino')
        .setDescription('View casino games and rules')
}; 