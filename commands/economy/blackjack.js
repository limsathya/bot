const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('quick.db');

module.exports = {
    name: 'blackjack',
    description: 'Play blackjack to win money',
    aliases: ['bj'],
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

            // Start new game
            const deck = createDeck();
            const playerHand = [drawCard(deck), drawCard(deck)];
            const dealerHand = [drawCard(deck), drawCard(deck)];
            
            const playerTotal = calculateHand(playerHand);
            const dealerTotal = calculateHand(dealerHand);

            // Check for blackjack
            if (playerTotal === 21) {
                const winnings = dealerTotal === 21 ? bet : bet * 2.5;
                const newBalance = userBalance - bet + winnings;
                db.set(`balance_${user.id}`, newBalance);

                const embed = new EmbedBuilder()
                    .setColor('#00ff00')
                    .setTitle('🃏 Blackjack')
                    .setDescription('**BLACKJACK!**')
                    .addFields(
                        { name: 'Your Hand', value: formatHand(playerHand), inline: true },
                        { name: 'Dealer Hand', value: formatHand(dealerHand), inline: true },
                        { name: 'Your Total', value: playerTotal.toString(), inline: true },
                        { name: 'Dealer Total', value: dealerTotal.toString(), inline: true },
                        { name: 'Bet', value: `$${bet.toLocaleString()}`, inline: true },
                        { name: 'Winnings', value: `$${winnings.toLocaleString()}`, inline: true },
                        { name: 'New Balance', value: `$${newBalance.toLocaleString()}`, inline: true }
                    )
                    .setTimestamp();

                await interaction.reply({ embeds: [embed] });
                return;
            }

            // Store game state for continuation
            const gameState = {
                deck: deck,
                playerHand: playerHand,
                dealerHand: dealerHand,
                bet: bet,
                userBalance: userBalance
            };
            
            db.set(`blackjack_${user.id}`, gameState);

            const embed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle('🃏 Blackjack')
                .setDescription('Your turn! Use `!hit` or `!stand`')
                .addFields(
                    { name: 'Your Hand', value: formatHand(playerHand), inline: true },
                    { name: 'Dealer Hand', value: `${dealerHand[0]} | ?`, inline: true },
                    { name: 'Your Total', value: playerTotal.toString(), inline: true },
                    { name: 'Bet', value: `$${bet.toLocaleString()}`, inline: true }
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
            return message.reply('Usage: !blackjack <bet> (minimum $10)');
        }

        const userBalance = db.get(`balance_${user.id}`) || 0;
        if (userBalance < bet) {
            return message.reply('You don\'t have enough money for that bet!');
        }

        // Start new game
        const deck = createDeck();
        const playerHand = [drawCard(deck), drawCard(deck)];
        const dealerHand = [drawCard(deck), drawCard(deck)];
        
        const playerTotal = calculateHand(playerHand);
        const dealerTotal = calculateHand(dealerHand);

        // Check for blackjack
        if (playerTotal === 21) {
            const winnings = dealerTotal === 21 ? bet : bet * 2.5;
            const newBalance = userBalance - bet + winnings;
            db.set(`balance_${user.id}`, newBalance);

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('🃏 Blackjack')
                .setDescription('**BLACKJACK!**')
                .addFields(
                    { name: 'Your Hand', value: formatHand(playerHand), inline: true },
                    { name: 'Dealer Hand', value: formatHand(dealerHand), inline: true },
                    { name: 'Your Total', value: playerTotal.toString(), inline: true },
                    { name: 'Dealer Total', value: dealerTotal.toString(), inline: true },
                    { name: 'Bet', value: `$${bet.toLocaleString()}`, inline: true },
                    { name: 'Winnings', value: `$${winnings.toLocaleString()}`, inline: true },
                    { name: 'New Balance', value: `$${newBalance.toLocaleString()}`, inline: true }
                )
                .setTimestamp();

            await message.reply({ embeds: [embed] });
            return;
        }

        // Store game state for continuation
        const gameState = {
            deck: deck,
            playerHand: playerHand,
            dealerHand: dealerHand,
            bet: bet,
            userBalance: userBalance
        };
        
        db.set(`blackjack_${user.id}`, gameState);

        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('🃏 Blackjack')
            .setDescription('Your turn! Use `!hit` or `!stand`')
            .addFields(
                { name: 'Your Hand', value: formatHand(playerHand), inline: true },
                { name: 'Dealer Hand', value: `${dealerHand[0]} | ?`, inline: true },
                { name: 'Your Total', value: playerTotal.toString(), inline: true },
                { name: 'Bet', value: `$${bet.toLocaleString()}`, inline: true }
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('blackjack')
        .setDescription('Play blackjack to win money')
        .addIntegerOption(option =>
            option.setName('bet')
                .setDescription('Amount to bet (minimum $10)')
                .setRequired(true)
                .setMinValue(10))
};

function createDeck() {
    const suits = ['♠', '♥', '♦', '♣'];
    const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const deck = [];
    
    for (const suit of suits) {
        for (const value of values) {
            deck.push({ suit, value });
        }
    }
    
    // Shuffle deck
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    
    return deck;
}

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