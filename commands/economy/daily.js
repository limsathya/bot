const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('quick.db');

module.exports = {
    name: 'daily',
    description: 'Collect your daily reward',
    aliases: ['dailyreward'],
    async execute(interaction, args) {
        // Handle slash command
        if (interaction.isCommand()) {
            const user = interaction.user;
            const lastDaily = db.get(`lastDaily_${user.id}`);
            const now = Date.now();
            const cooldown = 24 * 60 * 60 * 1000; // 24 hours

            if (lastDaily && (now - lastDaily) < cooldown) {
                const timeLeft = cooldown - (now - lastDaily);
                const hours = Math.floor(timeLeft / (1000 * 60 * 60));
                const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));

                const embed = new EmbedBuilder()
                    .setColor('#ff0000')
                    .setTitle('Daily Reward')
                    .setDescription(`You've already collected your daily reward! Come back in ${hours}h ${minutes}m`)
                    .setTimestamp();

                await interaction.reply({ embeds: [embed], ephemeral: true });
                return;
            }

            const baseReward = Math.floor(Math.random() * 1000) + 500; // 500-1500
            const userItems = db.get(`items_${user.id}`) || [];
            
            // Apply item bonuses
            let bonusMultiplier = 1;
            if (userItems.includes('house')) bonusMultiplier += 2; // 200% bonus
            if (userItems.includes('business')) bonusMultiplier += 1.5; // 150% bonus
            if (userItems.includes('yacht')) bonusMultiplier += 3; // 300% bonus
            if (userItems.includes('island')) bonusMultiplier += 5; // 500% bonus
            
            const reward = Math.floor(baseReward * bonusMultiplier);
            const currentBalance = db.get(`balance_${user.id}`) || 0;
            db.set(`balance_${user.id}`, currentBalance + reward);
            db.set(`lastDaily_${user.id}`, now);

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('Daily Reward Collected!')
                .setDescription(`You received **$${reward.toLocaleString()}**!`)
                .addFields(
                    { name: '💰 New Balance', value: `$${(currentBalance + reward).toLocaleString()}`, inline: true },
                    { name: '🎁 Base Reward', value: `$${baseReward.toLocaleString()}`, inline: true },
                    { name: '📈 Bonus Multiplier', value: `${bonusMultiplier.toFixed(1)}x`, inline: true }
                )
                .setTimestamp();

            if (bonusMultiplier > 1) {
                embed.addFields({ name: '🎯 Items Applied', value: userItems.map(item => {
                    const itemNames = { house: '🏠 House', business: '🏢 Business', yacht: '🛥️ Yacht', island: '🏝️ Private Island' };
                    return itemNames[item] || item;
                }).join(', '), inline: false });
            }

            await interaction.reply({ embeds: [embed] });
            return;
        }

        // Handle message command
        const message = interaction;
        const user = message.author;
        const lastDaily = db.get(`lastDaily_${user.id}`);
        const now = Date.now();
        const cooldown = 24 * 60 * 60 * 1000; // 24 hours

        if (lastDaily && (now - lastDaily) < cooldown) {
            const timeLeft = cooldown - (now - lastDaily);
            const hours = Math.floor(timeLeft / (1000 * 60 * 60));
            const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));

            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('Daily Reward')
                .setDescription(`You've already collected your daily reward! Come back in ${hours}h ${minutes}m`)
                .setTimestamp();

            await message.reply({ embeds: [embed] });
            return;
        }

        const baseReward = Math.floor(Math.random() * 1000) + 500; // 500-1500
        const userItems = db.get(`items_${user.id}`) || [];
        
        // Apply item bonuses
        let bonusMultiplier = 1;
        if (userItems.includes('house')) bonusMultiplier += 2; // 200% bonus
        if (userItems.includes('business')) bonusMultiplier += 1.5; // 150% bonus
        if (userItems.includes('yacht')) bonusMultiplier += 3; // 300% bonus
        if (userItems.includes('island')) bonusMultiplier += 5; // 500% bonus
        
        const reward = Math.floor(baseReward * bonusMultiplier);
        const currentBalance = db.get(`balance_${user.id}`) || 0;
        db.set(`balance_${user.id}`, currentBalance + reward);
        db.set(`lastDaily_${user.id}`, now);

        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('Daily Reward Collected!')
            .setDescription(`You received **$${reward.toLocaleString()}**!`)
            .addFields(
                { name: '💰 New Balance', value: `$${(currentBalance + reward).toLocaleString()}`, inline: true },
                { name: '🎁 Base Reward', value: `$${baseReward.toLocaleString()}`, inline: true },
                { name: '📈 Bonus Multiplier', value: `${bonusMultiplier.toFixed(1)}x`, inline: true }
            )
            .setTimestamp();

        if (bonusMultiplier > 1) {
            embed.addFields({ name: '🎯 Items Applied', value: userItems.map(item => {
                const itemNames = { house: '🏠 House', business: '🏢 Business', yacht: '🛥️ Yacht', island: '🏝️ Private Island' };
                return itemNames[item] || item;
            }).join(', '), inline: false });
        }

        await message.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('daily')
        .setDescription('Collect your daily reward')
}; 