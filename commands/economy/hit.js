const { EmbedBuilder } = require('discord.js');
const db = require('quick.db');

module.exports = {
    name: 'hit',
    description: 'Hit in blackjack (draw a card)',
    aliases: ['h'],
    async execute(interaction, args) {
        const user = interaction.user || interaction.author;
        const gameState = db.get(`blackjack_${user.id}`);
        
        if (!gameState) {
            return interaction.reply({ 
                content: 'You don\'t have an active blackjack game! Start one with `!blackjack <bet>`', 
                ephemeral: true 
            });
        }

        // Draw a card
        gameState.playerHand.push(drawCard(gameState.deck));
        const playerTotal = calculateHand(gameState.playerHand);

        // Check for bust
        if (playerTotal > 21) {
            const newBalance = gameState.userBalance - gameState.bet;
            db.set(`balance_${user.id}`, newBalance);
            db.delete(`blackjack_${user.id}`);

            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('🃏 Blackjack - BUST!')
                .setDescription('You went over 21!')
                .addFields(
                    { name: 'Your Hand', value: formatHand(gameState.playerHand), inline: true },
                    { name: 'Your Total', value: playerTotal.toString(), inline: true },
                    { name: 'Bet', value: `$${gameState.bet.toLocaleString()}`, inline: true },
                    { name: 'Loss', value: `$${gameState.bet.toLocaleString()}`, inline: true },
                    { name: 'New Balance', value: `$${newBalance.toLocaleString()}`, inline: true }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
            return;
        }

        // Update game state
        db.set(`blackjack_${user.id}`, gameState);

        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('🃏 Blackjack - Hit')
            .setDescription('Card drawn! Use `!hit` or `!stand`')
            .addFields(
                { name: 'Your Hand', value: formatHand(gameState.playerHand), inline: true },
                { name: 'Dealer Hand', value: `${gameState.dealerHand[0]} | ?`, inline: true },
                { name: 'Your Total', value: playerTotal.toString(), inline: true },
                { name: 'Bet', value: `$${gameState.bet.toLocaleString()}`, inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};

function drawCard(deck) {
    return deck.pop();
}

function calculateHand(hand) {
    let total = 0;
    let aces = 0;
    
    for (const card of hand) {
        if (card.value === 'A') {
            aces++;
            total += 11;
        } else if (['K', 'Q', 'J'].includes(card.value)) {
            total += 10;
        } else {
            total += parseInt(card.value);
        }
    }
    
    // Adjust aces if needed
    while (total > 21 && aces > 0) {
        total -= 10;
        aces--;
    }
    
    return total;
}

function formatHand(hand) {
    return hand.map(card => `${card.value}${card.suit}`).join(' ');
} 