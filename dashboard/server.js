const express = require('express');
const path = require('path');
const db = require('quick.db');
const { Client, GatewayIntentBits } = require('discord.js');

const app = express();
const PORT = process.env.DASHBOARD_PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Discord client for dashboard
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages
    ]
});

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API Routes
app.get('/api/stats', (req, res) => {
    try {
        const stats = {
            totalUsers: client.users.cache.size,
            totalGuilds: client.guilds.cache.size,
            totalChannels: client.channels.cache.size,
            uptime: process.uptime(),
            memoryUsage: process.memoryUsage(),
            platform: process.platform,
            nodeVersion: process.version
        };
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: 'Failed to get stats' });
    }
});

app.get('/api/economy', (req, res) => {
    try {
        const allUsers = db.all().filter(key => key.ID.startsWith('balance_'));
        const sortedUsers = allUsers
            .map(user => ({
                id: user.ID.replace('balance_', ''),
                balance: user.data
            }))
            .sort((a, b) => b.balance - a.balance)
            .slice(0, 10);

        const totalMoney = allUsers.reduce((acc, user) => acc + user.data, 0);
        const averageBalance = totalMoney / allUsers.length;

        res.json({
            leaderboard: sortedUsers,
            totalMoney: totalMoney,
            averageBalance: averageBalance,
            totalUsers: allUsers.length
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to get economy data' });
    }
});

app.get('/api/guilds', (req, res) => {
    try {
        const guilds = client.guilds.cache.map(guild => ({
            id: guild.id,
            name: guild.name,
            memberCount: guild.memberCount,
            ownerId: guild.ownerId,
            createdAt: guild.createdAt,
            icon: guild.iconURL()
        }));
        res.json(guilds);
    } catch (error) {
        res.status(500).json({ error: 'Failed to get guilds data' });
    }
});

app.get('/api/admin/actions', (req, res) => {
    const { action, userId, amount, reason } = req.query;
    const ownerId = process.env.OWNER_ID;

    // Verify admin access (simple token check)
    const adminToken = req.headers.authorization;
    if (!adminToken || adminToken !== `Bearer ${ownerId}`) {
        return res.status(403).json({ error: 'Unauthorized' });
    }

    try {
        switch (action) {
            case 'add-money':
                const currentBalance = db.get(`balance_${userId}`) || 0;
                db.set(`balance_${userId}`, currentBalance + parseInt(amount));
                res.json({ success: true, newBalance: currentBalance + parseInt(amount) });
                break;

            case 'remove-money':
                const balance = db.get(`balance_${userId}`) || 0;
                const newBalance = Math.max(0, balance - parseInt(amount));
                db.set(`balance_${userId}`, newBalance);
                res.json({ success: true, newBalance: newBalance });
                break;

            case 'reset-user':
                db.delete(`balance_${userId}`);
                db.delete(`bank_${userId}`);
                db.delete(`items_${userId}`);
                db.delete(`lastDaily_${userId}`);
                db.delete(`lastWork_${userId}`);
                res.json({ success: true });
                break;

            default:
                res.status(400).json({ error: 'Invalid action' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to perform action' });
    }
});

// Start server
function startDashboard() {
    app.listen(PORT, () => {
        console.log(`Dashboard running on http://localhost:${PORT}`);
    });
}

module.exports = { startDashboard, client }; 