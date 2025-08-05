const { EmbedBuilder } = require('discord.js');
const db = require('quick.db');

module.exports = {
    name: 'stand',
    description: 'Stand in blackjack (end your turn)',
    aliases: ['s'],
    async execute(interaction, args) {
        const user = interaction.user || interaction.author;
        const gameState = db.get(`blackjack_${user.id}`);
        
        if (!gameState) {
            return interaction.reply({ 
                content: 'You don\'t have an active blackjack game! Start one with `!blackjack <bet>`', 
                ephemeral: true 
            });
        }

        const playerTotal = calculateHand(gameState.playerHand);
        let dealerTotal = calculateHand(gameState.dealerHand);

        // Dealer plays
        while (dealerTotal < 17) {
            gameState.dealerHand.push(drawCard(gameState.deck));
            dealerTotal = calculateHand(gameState.dealerHand);
        }

        // Determine winner
        let result = '';
        let winnings = 0;
        let newBalance = gameState.userBalance;

        if (dealerTotal > 21) {
            // Dealer bust
            result = 'Dealer bust! You win!';
            winnings = gameState.bet * 2;
            newBalance = gameState.userBalance - gameState.bet + winnings;
        } else if (playerTotal > dealerTotal) {
            // Player wins
            result = 'You win!';
            winnings = gameState.bet * 2;
            newBalance = gameState.userBalance - gameState.bet + winnings;
        } else if (playerTotal < dealerTotal) {
            // Dealer wins
            result = 'Dealer wins!';
            winnings = 0;
            newBalance = gameState.userBalance - gameState.bet;
        } else {
            // Tie
            result = 'Push! It\'s a tie!';
            winnings = gameState.bet;
            newBalance = gameState.userBalance;
        }

        db.set(`balance_${user.id}`, newBalance);
        db.delete(`blackjack_${user.id}`);

        const embed = new EmbedBuilder()
            .setColor(result.includes('win') ? '#00ff00' : result.includes('tie') ? '#ffff00' : '#ff0000')
            .setTitle('🃏 Blackjack - Game Over')
            .setDescription(`**${result}**`)
            .addFields(
                { name: 'Your Hand', value: formatHand(gameState.playerHand), inline: true },
                { name: 'Dealer Hand', value: formatHand(gameState.dealerHand), inline: true },
                { name: 'Your Total', value: playerTotal.toString(), inline: true },
                { name: 'Dealer Total', value: dealerTotal.toString(), inline: true },
                { name: 'Bet', value: `$${gameState.bet.toLocaleString()}`, inline: true },
                { name: 'Winnings', value: `$${winnings.toLocaleString()}`, inline: true },
                { name: 'New Balance', value: `$${newBalance.toLocaleString()}`, inline: true }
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