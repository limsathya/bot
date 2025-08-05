const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: 'clear',
    description: 'Clear messages from the channel',
    aliases: ['purge', 'delete'],
    async execute(interaction, args) {
        // Handle slash command
        if (interaction.isCommand()) {
            const amount = interaction.options.getInteger('amount');
            const user = interaction.options.getUser('user');

            if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
                return interaction.reply({ content: 'You do not have permission to manage messages!', ephemeral: true });
            }

            if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageMessages)) {
                return interaction.reply({ content: 'I do not have permission to manage messages!', ephemeral: true });
            }

            if (amount < 1 || amount > 100) {
                return interaction.reply({ content: 'Please provide a number between 1 and 100!', ephemeral: true });
            }

            try {
                const messages = await interaction.channel.messages.fetch({ limit: amount });
                const filteredMessages = user 
                    ? messages.filter(msg => msg.author.id === user.id)
                    : messages;

                if (filteredMessages.size === 0) {
                    return interaction.reply({ content: 'No messages found to delete!', ephemeral: true });
                }

                await interaction.channel.bulkDelete(filteredMessages);
                await interaction.reply({ content: `Successfully deleted ${filteredMessages.size} messages!`, ephemeral: true });
            } catch (error) {
                await interaction.reply({ content: 'Failed to delete messages. Make sure they are not older than 14 days.', ephemeral: true });
            }
            return;
        }

        // Handle message command
        const message = interaction;
        const amount = parseInt(args[0]);

        if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
            return message.reply('You do not have permission to manage messages!');
        }

        if (!message.guild.members.me.permissions.has(PermissionFlagsBits.ManageMessages)) {
            return message.reply('I do not have permission to manage messages!');
        }

        if (!amount || amount < 1 || amount > 100) {
            return message.reply('Please provide a valid number between 1 and 100!');
        }

        try {
            const messages = await message.channel.messages.fetch({ limit: amount });
            await message.channel.bulkDelete(messages);
            await message.reply(`Successfully deleted ${messages.size} messages!`);
        } catch (error) {
            await message.reply('Failed to delete messages. Make sure they are not older than 14 days.');
        }
    },
    data: new SlashCommandBuilder()
        .setName('clear')
        .setDescription('Clear messages from the channel')
        .addIntegerOption(option =>
            option.setName('amount')
                .setDescription('Number of messages to delete (1-100)')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(100))
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Only delete messages from this user'))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
}; 