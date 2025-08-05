const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'dashboard',
    description: 'Get dashboard access information',
    aliases: ['web'],
    async execute(interaction, args) {
        // Check if user is bot owner
        const ownerId = process.env.OWNER_ID || 'your_owner_id_here';
        const isOwner = interaction.user?.id === ownerId || interaction.author?.id === ownerId;
        
        const dashboardUrl = process.env.DASHBOARD_URL || 'http://localhost:3000';
        const dashboardPort = process.env.DASHBOARD_PORT || 3000;
        
        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('🌐 Dashboard Access')
            .setDescription('Access your Discord bot dashboard')
            .addFields(
                { name: 'Dashboard URL', value: dashboardUrl, inline: false },
                { name: 'Port', value: dashboardPort.toString(), inline: true },
                { name: 'Status', value: '🟢 Online', inline: true }
            )
            .setTimestamp();

        if (isOwner) {
            embed.addFields(
                { 
                    name: '🔐 Admin Access', 
                    value: `Add \`?token=${ownerId}\` to the URL for admin access\nExample: \`${dashboardUrl}?token=${ownerId}\``, 
                    inline: false 
                },
                { 
                    name: '📊 Admin Features', 
                    value: '• Economy management\n• User data management\n• Bot statistics\n• Guild information\n• Database operations', 
                    inline: false 
                }
            );
        } else {
            embed.addFields(
                { 
                    name: '👥 Member Features', 
                    value: '• View bot statistics\n• Economy leaderboard\n• Guild information\n• Real-time updates', 
                    inline: false 
                }
            );
        }

        embed.addFields(
            { 
                name: '📱 Dashboard Features', 
                value: '• Real-time statistics\n• Economy leaderboard\n• Guild management\n• Admin panel (owner only)\n• Responsive design\n• Auto-refresh data', 
                inline: false 
            },
            { 
                name: '🔧 Setup Instructions', 
                value: '1. Make sure the dashboard server is running\n2. Open the dashboard URL in your browser\n3. For admin access, add your user ID as token parameter', 
                inline: false 
            }
        );

        await interaction.reply({ embeds: [embed] });
    },
    data: new SlashCommandBuilder()
        .setName('dashboard')
        .setDescription('Get dashboard access information')
}; 