const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('quick.db');

module.exports = {
    name: 'balance',
    description: 'Check your or another user\'s balance',
    aliases: ['bal', 'money'],
    async execute(interaction, args) {
        // Handle slash command
        if (interaction.isCommand()) {
            const user = interaction.options.getUser('user') || interaction.user;
            
            const balance = db.get(`balance_${user.id}`) || 0;
            const bank = db.get(`bank_${user.id}`) || 0;
            const total = balance + bank;

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle(`${user.username}'s Balance`)
                .setThumbnail(user.displayAvatarURL())
                .addFields(
                    { name: '💵 Cash', value: `$${balance.toLocaleString()}`, inline: true },
                    { name: '🏦 Bank', value: `$${bank.toLocaleString()}`, inline: true },
                    { name: '💰 Total', value: `$${total.toLocaleString()}`, inline: true }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
            return;
        }

        // Handle message command
        const message = interaction;
        const user = message.mentions.users.first() || message.author;
        
        const balance = db.get(`balance_${user.id}`) || 0;
        const bank = db.get(`bank_${user.id}`) || 0;
        const total = balance + bank;

        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle(`${user.username}'s Balance`)
            .setThumbnail(user.displayAvatarURL())
            .addFields(
                { name: '💵 Cash', value: `$${balance.toLocaleString()}`, inline: true },
                { name: '🏦 Bank', value: `$${bank.toLocaleString()}`, inline: true },
                { name: '💰 Total', value: `$${total.toLocaleString()}`, inline: true }
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('balance')
        .setDescription('Check your or another user\'s balance')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('User to check balance for'))
}; 