const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: 'ban',
    description: 'Ban a user from the server',
    aliases: ['banish'],
    async execute(interaction, args) {
        // Handle slash command
        if (interaction.isCommand()) {
            const user = interaction.options.getUser('user');
            const reason = interaction.options.getString('reason') || 'No reason provided';
            const deleteMessageDays = interaction.options.getInteger('delete_messages') || 0;

            if (!interaction.member.permissions.has(PermissionFlagsBits.BanMembers)) {
                return interaction.reply({ content: 'You do not have permission to ban members!', ephemeral: true });
            }

            if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.BanMembers)) {
                return interaction.reply({ content: 'I do not have permission to ban members!', ephemeral: true });
            }

            try {
                await interaction.guild.members.ban(user, { 
                    reason: reason,
                    deleteMessageDays: deleteMessageDays
                });
                await interaction.reply(`Successfully banned ${user.tag} for: ${reason}`);
            } catch (error) {
                await interaction.reply({ content: 'Failed to ban the user. Make sure I have the proper permissions.', ephemeral: true });
            }
            return;
        }

        // Handle message command
        const message = interaction;
        const user = message.mentions.users.first();
        const reason = args.slice(1).join(' ') || 'No reason provided';

        if (!message.member.permissions.has(PermissionFlagsBits.BanMembers)) {
            return message.reply('You do not have permission to ban members!');
        }

        if (!message.guild.members.me.permissions.has(PermissionFlagsBits.BanMembers)) {
            return message.reply('I do not have permission to ban members!');
        }

        if (!user) {
            return message.reply('Please mention a user to ban!');
        }

        try {
            await message.guild.members.ban(user, { reason: reason });
            await message.reply(`Successfully banned ${user.tag} for: ${reason}`);
        } catch (error) {
            await message.reply('Failed to ban the user. Make sure I have the proper permissions.');
        }
    },
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Ban a user from the server')
        .addUserOption(option => 
            option.setName('user')
                .setDescription('The user to ban')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('Reason for banning'))
        .addIntegerOption(option =>
            option.setName('delete_messages')
                .setDescription('Number of days of messages to delete (0-7)')
                .setMinValue(0)
                .setMaxValue(7))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
}; 