const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('quick.db');

module.exports = {
    name: 'work',
    description: 'Work to earn money',
    aliases: ['job'],
    async execute(interaction, args) {
        // Handle slash command
        if (interaction.isCommand()) {
            const user = interaction.user;
            const lastWork = db.get(`lastWork_${user.id}`);
            const now = Date.now();
            const cooldown = 30 * 60 * 1000; // 30 minutes

            if (lastWork && (now - lastWork) < cooldown) {
                const timeLeft = cooldown - (now - lastWork);
                const minutes = Math.floor(timeLeft / (1000 * 60));
                const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

                const embed = new EmbedBuilder()
                    .setColor('#ff0000')
                    .setTitle('💼 Work')
                    .setDescription(`You're too tired to work! Come back in ${minutes}m ${seconds}s`)
                    .setTimestamp();

                await interaction.reply({ embeds: [embed], ephemeral: true });
                return;
            }

            const jobs = [
                { name: 'Programmer', earnings: [100, 200], message: 'You wrote some code and earned' },
                { name: 'Chef', earnings: [80, 150], message: 'You cooked delicious meals and earned' },
                { name: 'Artist', earnings: [120, 250], message: 'You created beautiful art and earned' },
                { name: 'Teacher', earnings: [90, 180], message: 'You taught students and earned' },
                { name: 'Doctor', earnings: [150, 300], message: 'You helped patients and earned' },
                { name: 'Engineer', earnings: [110, 220], message: 'You designed a building and earned' },
                { name: 'Writer', earnings: [70, 140], message: 'You wrote a story and earned' },
                { name: 'Musician', earnings: [95, 190], message: 'You performed music and earned' }
            ];

            const job = jobs[Math.floor(Math.random() * jobs.length)];
            const baseEarnings = Math.floor(Math.random() * (job.earnings[1] - job.earnings[0] + 1)) + job.earnings[0];
            const userItems = db.get(`items_${user.id}`) || [];
            
            // Apply item bonuses
            let bonusMultiplier = 1;
            if (userItems.includes('laptop')) bonusMultiplier += 0.5; // 50% bonus
            if (userItems.includes('car')) bonusMultiplier += 1; // 100% bonus
            if (userItems.includes('business')) bonusMultiplier += 1.5; // 150% bonus
            if (userItems.includes('yacht')) bonusMultiplier += 3; // 300% bonus
            if (userItems.includes('island')) bonusMultiplier += 5; // 500% bonus
            
            const earnings = Math.floor(baseEarnings * bonusMultiplier);
            const currentBalance = db.get(`balance_${user.id}`) || 0;

            db.set(`balance_${user.id}`, currentBalance + earnings);
            db.set(`lastWork_${user.id}`, now);

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('💼 Work Complete!')
                .setDescription(`${job.message} **$${earnings.toLocaleString()}**!`)
                .addFields(
                    { name: 'Job', value: job.name, inline: true },
                    { name: '💰 Base Earnings', value: `$${baseEarnings.toLocaleString()}`, inline: true },
                    { name: '📈 Bonus Multiplier', value: `${bonusMultiplier.toFixed(1)}x`, inline: true },
                    { name: '💵 New Balance', value: `$${(currentBalance + earnings).toLocaleString()}`, inline: false }
                )
                .setTimestamp();

            if (bonusMultiplier > 1) {
                embed.addFields({ name: '🎯 Items Applied', value: userItems.map(item => {
                    const itemNames = { laptop: '💻 Laptop', car: '🚗 Car', business: '🏢 Business', yacht: '🛥️ Yacht', island: '🏝️ Private Island' };
                    return itemNames[item] || item;
                }).join(', '), inline: false });
            }

            await interaction.reply({ embeds: [embed] });
            return;
        }

        // Handle message command
        const message = interaction;
        const user = message.author;
        const lastWork = db.get(`lastWork_${user.id}`);
        const now = Date.now();
        const cooldown = 30 * 60 * 1000; // 30 minutes

        if (lastWork && (now - lastWork) < cooldown) {
            const timeLeft = cooldown - (now - lastWork);
            const minutes = Math.floor(timeLeft / (1000 * 60));
            const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('💼 Work')
                .setDescription(`You're too tired to work! Come back in ${minutes}m ${seconds}s`)
                .setTimestamp();

            await message.reply({ embeds: [embed] });
            return;
        }

        const jobs = [
            { name: 'Programmer', earnings: [100, 200], message: 'You wrote some code and earned' },
            { name: 'Chef', earnings: [80, 150], message: 'You cooked delicious meals and earned' },
            { name: 'Artist', earnings: [120, 250], message: 'You created beautiful art and earned' },
            { name: 'Teacher', earnings: [90, 180], message: 'You taught students and earned' },
            { name: 'Doctor', earnings: [150, 300], message: 'You helped patients and earned' },
            { name: 'Engineer', earnings: [110, 220], message: 'You designed a building and earned' },
            { name: 'Writer', earnings: [70, 140], message: 'You wrote a story and earned' },
            { name: 'Musician', earnings: [95, 190], message: 'You performed music and earned' }
        ];

        const job = jobs[Math.floor(Math.random() * jobs.length)];
        const baseEarnings = Math.floor(Math.random() * (job.earnings[1] - job.earnings[0] + 1)) + job.earnings[0];
        const userItems = db.get(`items_${user.id}`) || [];
        
        // Apply item bonuses
        let bonusMultiplier = 1;
        if (userItems.includes('laptop')) bonusMultiplier += 0.5; // 50% bonus
        if (userItems.includes('car')) bonusMultiplier += 1; // 100% bonus
        if (userItems.includes('business')) bonusMultiplier += 1.5; // 150% bonus
        if (userItems.includes('yacht')) bonusMultiplier += 3; // 300% bonus
        if (userItems.includes('island')) bonusMultiplier += 5; // 500% bonus
        
        const earnings = Math.floor(baseEarnings * bonusMultiplier);
        const currentBalance = db.get(`balance_${user.id}`) || 0;

        db.set(`balance_${user.id}`, currentBalance + earnings);
        db.set(`lastWork_${user.id}`, now);

        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('💼 Work Complete!')
            .setDescription(`${job.message} **$${earnings.toLocaleString()}**!`)
            .addFields(
                { name: 'Job', value: job.name, inline: true },
                { name: '💰 Base Earnings', value: `$${baseEarnings.toLocaleString()}`, inline: true },
                { name: '📈 Bonus Multiplier', value: `${bonusMultiplier.toFixed(1)}x`, inline: true },
                { name: '💵 New Balance', value: `$${(currentBalance + earnings).toLocaleString()}`, inline: false }
            )
            .setTimestamp();

        if (bonusMultiplier > 1) {
            embed.addFields({ name: '🎯 Items Applied', value: userItems.map(item => {
                const itemNames = { laptop: '💻 Laptop', car: '🚗 Car', business: '🏢 Business', yacht: '🛥️ Yacht', island: '🏝️ Private Island' };
                return itemNames[item] || item;
            }).join(', '), inline: false });
        }

        await message.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('work')
        .setDescription('Work to earn money')
}; 