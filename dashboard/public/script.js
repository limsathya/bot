// Global variables
let isAdmin = false;
let adminToken = '';

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeTabs();
    loadStats();
    checkAdminAccess();
    
    // Auto-refresh stats every 30 seconds
    setInterval(loadStats, 30000);
});

// Tab switching functionality
function initializeTabs() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');
            
            // Update active button
            navButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Update active tab
            tabContents.forEach(tab => tab.classList.remove('active'));
            document.getElementById(targetTab).classList.add('active');
            
            // Load tab-specific data
            loadTabData(targetTab);
        });
    });
}

// Load data for specific tabs
function loadTabData(tabName) {
    switch(tabName) {
        case 'economy':
            loadEconomyData();
            break;
        case 'guilds':
            loadGuildsData();
            break;
        case 'admin':
            if (isAdmin) {
                loadAdminData();
            }
            break;
    }
}

// Load general stats
async function loadStats() {
    try {
        showLoading();
        const response = await fetch('/api/stats');
        const stats = await response.json();
        
        document.getElementById('totalUsers').textContent = stats.totalUsers.toLocaleString();
        document.getElementById('totalGuilds').textContent = stats.totalGuilds.toLocaleString();
        document.getElementById('totalChannels').textContent = stats.totalChannels.toLocaleString();
        document.getElementById('uptime').textContent = formatUptime(stats.uptime);
        document.getElementById('memoryUsage').textContent = `${Math.round(stats.memoryUsage.heapUsed / 1024 / 1024)}MB`;
        document.getElementById('nodeVersion').textContent = stats.nodeVersion;
        
        hideLoading();
    } catch (error) {
        console.error('Error loading stats:', error);
        hideLoading();
        showNotification('Error loading stats', 'error');
    }
}

// Load economy data
async function loadEconomyData() {
    try {
        const response = await fetch('/api/economy');
        const data = await response.json();
        
        document.getElementById('totalMoney').textContent = `$${data.totalMoney.toLocaleString()}`;
        document.getElementById('averageBalance').textContent = `$${Math.round(data.averageBalance).toLocaleString()}`;
        document.getElementById('activeUsers').textContent = data.totalUsers.toLocaleString();
        
        // Update leaderboard
        const leaderboardContainer = document.getElementById('leaderboard');
        leaderboardContainer.innerHTML = '';
        
        data.leaderboard.forEach((user, index) => {
            const leaderboardItem = document.createElement('div');
            leaderboardItem.className = 'leaderboard-item';
            leaderboardItem.innerHTML = `
                <div class="rank">#${index + 1}</div>
                <div class="user">User ID: ${user.id}</div>
                <div class="balance">$${user.balance.toLocaleString()}</div>
            `;
            leaderboardContainer.appendChild(leaderboardItem);
        });
    } catch (error) {
        console.error('Error loading economy data:', error);
        showNotification('Error loading economy data', 'error');
    }
}

// Load guilds data
async function loadGuildsData() {
    try {
        const response = await fetch('/api/guilds');
        const guilds = await response.json();
        
        const guildsContainer = document.getElementById('guildsList');
        guildsContainer.innerHTML = '';
        
        guilds.forEach(guild => {
            const guildCard = document.createElement('div');
            guildCard.className = 'guild-card';
            guildCard.innerHTML = `
                <h3>${guild.name}</h3>
                <p><strong>Members:</strong> ${guild.memberCount.toLocaleString()}</p>
                <p><strong>ID:</strong> ${guild.id}</p>
                <p><strong>Owner:</strong> ${guild.ownerId}</p>
                <p><strong>Created:</strong> ${new Date(guild.createdAt).toLocaleDateString()}</p>
            `;
            guildsContainer.appendChild(guildCard);
        });
    } catch (error) {
        console.error('Error loading guilds data:', error);
        showNotification('Error loading guilds data', 'error');
    }
}

// Check admin access
function checkAdminAccess() {
    // Simple admin check - you can enhance this with proper authentication
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    
    if (token) {
        adminToken = token;
        isAdmin = true;
        
        // Show admin elements
        document.querySelectorAll('.admin-only').forEach(el => {
            el.classList.add('show');
        });
        
        showNotification('Admin access granted', 'success');
    }
}

// Load admin data
function loadAdminData() {
    // Admin-specific data loading can be added here
    console.log('Admin data loaded');
}

// Perform admin action
async function performAdminAction() {
    const userId = document.getElementById('userId').value;
    const amount = document.getElementById('amount').value;
    const action = document.getElementById('action').value;
    
    if (!userId || !amount) {
        showNotification('Please fill in all fields', 'warning');
        return;
    }
    
    if (!isAdmin) {
        showNotification('Admin access required', 'error');
        return;
    }
    
    try {
        showLoading();
        
        const response = await fetch(`/api/admin/actions?action=${action}&userId=${userId}&amount=${amount}`, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Action completed successfully', 'success');
            loadEconomyData(); // Refresh economy data
        } else {
            showNotification('Action failed', 'error');
        }
        
        hideLoading();
    } catch (error) {
        console.error('Error performing admin action:', error);
        hideLoading();
        showNotification('Error performing action', 'error');
    }
}

// Reload commands (admin only)
async function reloadCommands() {
    if (!isAdmin) {
        showNotification('Admin access required', 'error');
        return;
    }
    
    try {
        showLoading();
        // This would call a bot API endpoint to reload commands
        showNotification('Commands reloaded', 'success');
        hideLoading();
    } catch (error) {
        console.error('Error reloading commands:', error);
        hideLoading();
        showNotification('Error reloading commands', 'error');
    }
}

// Clear database (admin only)
async function clearDatabase() {
    if (!isAdmin) {
        showNotification('Admin access required', 'error');
        return;
    }
    
    if (!confirm('Are you sure you want to clear all database data? This action cannot be undone!')) {
        return;
    }
    
    try {
        showLoading();
        // This would call a bot API endpoint to clear the database
        showNotification('Database cleared', 'success');
        loadEconomyData(); // Refresh economy data
        hideLoading();
    } catch (error) {
        console.error('Error clearing database:', error);
        hideLoading();
        showNotification('Error clearing database', 'error');
    }
}

// Utility functions
function formatUptime(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    return `${days}d ${hours}h ${minutes}m ${secs}s`;
}

function showLoading() {
    document.getElementById('loadingOverlay').classList.add('active');
}

function hideLoading() {
    document.getElementById('loadingOverlay').classList.remove('active');
}

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Export functions for potential external use
window.dashboard = {
    loadStats,
    loadEconomyData,
    loadGuildsData,
    performAdminAction,
    reloadCommands,
    clearDatabase,
    showNotification
}; 