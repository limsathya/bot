const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: 'kick',
    description: 'Kick a user from the server',
    aliases: ['boot'],
    async execute(interaction, args) {
        // Handle slash command
        if (interaction.isCommand()) {
            const user = interaction.options.getUser('user');
            const reason = interaction.options.getString('reason') || 'No reason provided';

            if (!interaction.member.permissions.has(PermissionFlagsBits.KickMembers)) {
                return interaction.reply({ content: 'You do not have permission to kick members!', ephemeral: true });
            }

            if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.KickMembers)) {
                return interaction.reply({ content: 'I do not have permission to kick members!', ephemeral: true });
            }

            try {
                await interaction.guild.members.kick(user, reason);
                await interaction.reply(`Successfully kicked ${user.tag} for: ${reason}`);
            } catch (error) {
                await interaction.reply({ content: 'Failed to kick the user. Make sure I have the proper permissions.', ephemeral: true });
            }
            return;
        }

        // Handle message command
        const message = interaction;
        const user = message.mentions.users.first();
        const reason = args.slice(1).join(' ') || 'No reason provided';

        if (!message.member.permissions.has(PermissionFlagsBits.KickMembers)) {
            return message.reply('You do not have permission to kick members!');
        }

        if (!message.guild.members.me.permissions.has(PermissionFlagsBits.KickMembers)) {
            return message.reply('I do not have permission to kick members!');
        }

        if (!user) {
            return message.reply('Please mention a user to kick!');
        }

        try {
            await message.guild.members.kick(user, reason);
            await message.reply(`Successfully kicked ${user.tag} for: ${reason}`);
        } catch (error) {
            await message.reply('Failed to kick the user. Make sure I have the proper permissions.');
        }
    },
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kick a user from the server')
        .addUserOption(option => 
            option.setName('user')
                .setDescription('The user to kick')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('Reason for kicking'))
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
}; 