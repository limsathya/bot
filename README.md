# Discord Bot

A comprehensive Discord bot with moderation, economy, music features, casino games, web dashboard, and a complete admin system for the owner.

## Features

### 🛡️ Moderation Commands
- **Kick** - Kick users from the server
- **Ban** - Ban users from the server with optional message deletion
- **Clear** - Delete messages from the channel

### 💰 Economy Commands
- **Balance** - Check your or another user's balance
- **Daily** - Collect daily rewards (with item bonuses)
- **Work** - Work to earn money (with item bonuses)
- **Transfer** - Transfer money to other users
- **Shop** - View available items to purchase
- **Buy** - Purchase items from the shop
- **Inventory** - View your owned items

### 🎰 Casino Commands
- **Casino** - View all casino games and rules
- **Slots** - Play slots with various payouts
- **Coinflip** - Flip a coin to win money
- **Dice** - Roll dice and guess the number
- **Blackjack** - Play blackjack against the dealer
- **Hit** - Draw a card in blackjack
- **Stand** - End your turn in blackjack

### 🎵 Music Commands
- **Play** - Play music from YouTube, Spotify, or SoundCloud with autoplay option
- **Queue** - View and manage the music queue
- **Autoplay** - Toggle autoplay for similar songs
- **Loop** - Toggle loop for current song
- **Remove** - Remove songs from the queue
- **Shuffle** - Shuffle the music queue
- **Clear** - Clear the music queue
- **Nowplaying** - Show currently playing song
- **Skip** - Skip the current song
- **Pause** - Pause the current song
- **Resume** - Resume the paused song
- **Stop** - Stop music and clear queue
- **Volume** - Set music volume (0-100%)

### 🌐 Dashboard Commands
- **Dashboard** - Get dashboard access information and URL

### 👑 Admin Commands (Owner Only)
- **Economy Admin** - Manage economy data (add/remove/set money, reset users, leaderboard)
- **Music Admin** - Control music system (disconnect, status, force-stop)
- **Moderation Admin** - Advanced moderation (force kick/ban, unban, clear all, server info)
- **Bot Admin** - Comprehensive bot management (status, reload, database clear, guilds, eval)

## Economy Game Features

### Items System
- **💻 Laptop** ($1,000) - Increases work earnings by 50%
- **🚗 Car** ($5,000) - Increases work earnings by 100%
- **🏠 House** ($25,000) - Increases daily reward by 200%
- **🏢 Business** ($100,000) - Increases all earnings by 150%
- **🛥️ Yacht** ($500,000) - Increases all earnings by 300%
- **🏝️ Private Island** ($1,000,000) - Increases all earnings by 500%

### Work System
- 8 different jobs with varying pay rates
- 30-minute cooldown between work sessions
- Item bonuses stack multiplicatively

### Daily Rewards
- Collect rewards every 24 hours
- Base reward: $500-$1,500
- Item bonuses apply to daily rewards

## Casino System Features

### 🎰 Slots
- **Triple 7s**: 50x payout (JACKPOT!)
- **Triple Diamonds**: 25x payout
- **Triple Slot Machines**: 20x payout
- **Triple Stars**: 15x payout
- **Triple Cherries**: 10x payout
- **Triple Grapes**: 8x payout
- **Triple Oranges**: 6x payout
- **Triple Apples**: 4x payout
- **Two of a kind**: 2x payout
- Minimum bet: $10

### 🪙 Coin Flip
- Simple heads or tails game
- 1x payout (double your bet)
- 50/50 chance to win
- Minimum bet: $10

### 🎲 Dice
- Guess a number from 1-6
- 4x payout for correct guess
- 1/6 chance to win
- Minimum bet: $10

### 🃏 Blackjack
- Classic card game against the dealer
- **Blackjack**: 2.5x payout
- **Win**: 2x payout
- **Tie**: Return your bet
- **Bust**: Lose your bet
- Dealer hits on 16, stands on 17
- Use `!hit` to draw cards, `!stand` to end turn
- Minimum bet: $10

## Music System Features

### 🎵 Advanced Music Player
- **Multi-Platform Support**: YouTube, Spotify, SoundCloud
- **Playlist Support**: Add entire YouTube playlists to queue
- **Queue Management**: View, remove, shuffle, clear queue
- **Autoplay**: Automatically play similar songs when queue ends
- **Loop Mode**: Repeat current song indefinitely
- **Volume Control**: Adjust volume from 0-100%
- **Rich Embeds**: Beautiful song information displays

### 🔄 Autoplay System
- **Smart Recommendations**: Finds similar songs based on current track
- **Continuous Playback**: Keeps music playing when queue is empty
- **Toggle Control**: Enable/disable autoplay anytime
- **Random Selection**: Chooses from multiple similar songs

### 📋 Queue Management
- **Queue Display**: Shows current song and upcoming tracks
- **Song Removal**: Remove specific songs by position
- **Queue Shuffle**: Randomize upcoming songs
- **Queue Clear**: Remove all songs from queue
- **Position Tracking**: Shows song position and duration

### ⚙️ Playback Controls
- **Play/Pause**: Control music playback
- **Skip**: Skip to next song
- **Volume**: Adjust audio levels
- **Stop**: Stop music and clear queue
- **Now Playing**: Show current song information

### 🎼 Supported Sources
- **YouTube**: Videos, playlists, live streams
- **Spotify**: Tracks, albums, playlists
- **SoundCloud**: Tracks, playlists
- **Search**: Find songs by name or artist

## Web Dashboard Features

### 📊 Overview Tab
- **Real-time Statistics**: Users, guilds, channels, uptime
- **System Information**: Memory usage, Node version, platform
- **Auto-refresh**: Updates every 30 seconds
- **Responsive Design**: Works on all devices

### 💰 Economy Tab
- **Economy Statistics**: Total money, average balance, active users
- **Leaderboard**: Top 10 richest users
- **Real-time Updates**: Live economy data

### 🏠 Guilds Tab
- **Guild Information**: Name, member count, owner, creation date
- **Guild Cards**: Visual representation of all servers
- **Detailed Stats**: Complete guild breakdown

### 👑 Admin Panel (Owner Only)
- **Economy Management**: Add/remove money, reset users
- **Quick Actions**: Reload commands, clear database
- **Secure Access**: Token-based authentication
- **Real-time Control**: Instant bot management

### 🔐 Security Features
- **Admin Authentication**: Token-based admin access
- **Permission Checks**: Owner-only admin features
- **Secure API**: Protected admin endpoints
- **Session Management**: Safe admin sessions

## Admin System Features

### Economy Admin
- **Add Money** - Give money to any user
- **Remove Money** - Take money from any user
- **Set Money** - Set exact balance for any user
- **Reset User** - Clear all economy data for a user
- **Leaderboard** - View top 10 richest users

### Music Admin
- **Disconnect** - Force disconnect from voice channels
- **Status** - Check music system status
- **Force Stop** - Stop music and disconnect forcefully

### Moderation Admin
- **Force Kick** - Kick users without permission checks
- **Force Ban** - Ban users without permission checks
- **Unban** - Unban users from the server
- **Clear All** - Delete all messages in a channel
- **Server Info** - View detailed server information

### Bot Admin
- **Status** - View bot uptime, memory usage, and statistics
- **Reload** - Reload command cache
- **Database Clear** - Clear all economy data
- **Guilds** - List all servers the bot is in
- **Eval** - Execute JavaScript code (dangerous, use carefully)

## Setup

### Prerequisites
- Node.js 16.9.0 or higher
- Discord Bot Token
- Discord Application Client ID
- Discord User ID (for admin commands)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd discordbot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   Copy `env.example` to `.env` and fill in your values:
   ```bash
   cp env.example .env
   ```
   
   Edit `.env`:
   ```
   DISCORD_TOKEN=your_discord_bot_token_here
   CLIENT_ID=your_discord_client_id_here
   OWNER_ID=your_discord_user_id_here
   DASHBOARD_PORT=3000
   DASHBOARD_URL=http://localhost:3000
   ```

4. **Deploy slash commands**
   ```bash
   node deploy-commands.js
   ```

5. **Start the bot**
   ```bash
   npm start
   ```

   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

6. **Access the dashboard**
   - Open your browser and go to `http://localhost:3000`
   - For admin access, add `?token=YOUR_USER_ID` to the URL
   - Example: `http://localhost:3000?token=123456789`

## Bot Setup

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application
3. Go to the "Bot" section and create a bot
4. Copy the bot token and add it to your `.env` file
5. Go to the "OAuth2" section and copy the Client ID
6. Add the Client ID to your `.env` file
7. Copy your Discord User ID and add it as OWNER_ID
8. Generate an invite link with the following permissions:
   - Send Messages
   - Use Slash Commands
   - Manage Messages
   - Kick Members
   - Ban Members
   - Connect
   - Speak
   - Use Voice Activity

## Usage

### Prefix Commands
Use `!` as the prefix for message commands:
- `!kick @user [reason]`
- `!ban @user [reason]`
- `!clear [amount]`
- `!balance [@user]`
- `!daily`
- `!work`
- `!transfer @user [amount]`
- `!shop`
- `!buy [item]`
- `!inventory [@user]`
- `!casino`
- `!slots [bet]`
- `!coinflip [bet] [heads/tails]`
- `!dice [bet] [guess 1-6]`
- `!blackjack [bet]`
- `!hit`
- `!stand`
- `!play [song name or URL]`
- `!queue`
- `!autoplay`
- `!loop`
- `!remove [position]`
- `!shuffle`
- `!clear`
- `!nowplaying`
- `!skip`
- `!pause`
- `!resume`
- `!stop`
- `!volume [0-100]`
- `!dashboard`

### Admin Commands (Owner Only)
- `!economy-admin [action] @user [amount]`
- `!music-admin [action]`
- `!moderation-admin [action] @user [reason]`
- `!bot-admin [action] [code]`

### Slash Commands
Use `/` for slash commands:
- `/kick user:[user] reason:[reason]`
- `/ban user:[user] reason:[reason] delete_messages:[days]`
- `/clear amount:[number] user:[user]`
- `/balance user:[user]`
- `/daily`
- `/work`
- `/transfer user:[user] amount:[number]`
- `/shop`
- `/buy item:[item]`
- `/inventory user:[user]`
- `/casino`
- `/slots bet:[amount]`
- `/coinflip bet:[amount] choice:[heads/tails]`
- `/dice bet:[amount] guess:[1-6]`
- `/blackjack bet:[amount]`
- `/play query:[song name or URL] autoplay:[true/false]`
- `/queue`
- `/autoplay`
- `/loop`
- `/remove position:[number]`
- `/shuffle`
- `/clear`
- `/nowplaying`
- `/skip`
- `/pause`
- `/resume`
- `/stop`
- `/volume volume:[0-100]`
- `/dashboard`

### Admin Slash Commands (Owner Only)
- `/economy-admin action:[action] user:[user] amount:[amount]`
- `/music-admin action:[action]`
- `/moderation-admin action:[action] user:[user] reason:[reason]`
- `/bot-admin action:[action] code:[code]`

## Dashboard Access

### Member Access
- **URL**: `http://localhost:3000`
- **Features**: View statistics, economy leaderboard, guild information
- **No Authentication Required**: Public access for viewing

### Admin Access
- **URL**: `http://localhost:3000?token=YOUR_USER_ID`
- **Features**: All member features plus admin panel
- **Authentication**: Token-based access using your Discord User ID

### Dashboard Features
- **Real-time Updates**: Auto-refresh every 30 seconds
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Modern UI**: Dark theme with glassmorphism effects
- **Interactive Elements**: Hover effects and smooth animations
- **Secure Admin Panel**: Protected admin-only features

## Dependencies

- **discord.js** - Discord API wrapper
- **@discordjs/voice** - Voice functionality
- **@discordjs/opus** - Audio encoding
- **play-dl** - YouTube audio streaming
- **libsodium-wrappers** - Voice encryption
- **quick.db** - Simple database for economy
- **dotenv** - Environment variables
- **nodemon** - Development auto-restart
- **express** - Web server for dashboard

## File Structure

```
discordbot/
├── commands/
│   ├── moderation/
│   │   ├── kick.js
│   │   ├── ban.js
│   │   └── clear.js
│   ├── economy/
│   │   ├── balance.js
│   │   ├── daily.js
│   │   ├── work.js
│   │   ├── transfer.js
│   │   ├── shop.js
│   │   ├── buy.js
│   │   ├── inventory.js
│   │   ├── casino.js
│   │   ├── slots.js
│   │   ├── coinflip.js
│   │   ├── dice.js
│   │   ├── blackjack.js
│   │   ├── hit.js
│   │   └── stand.js
│   ├── music/
│   │   ├── play.js
│   │   ├── queue.js
│   │   ├── autoplay.js
│   │   ├── loop.js
│   │   ├── remove.js
│   │   ├── shuffle.js
│   │   ├── clear.js
│   │   ├── nowplaying.js
│   │   ├── skip.js
│   │   ├── pause.js
│   │   ├── resume.js
│   │   ├── stop.js
│   │   └── volume.js
│   └── admin/
│       ├── economy-admin.js
│       ├── music-admin.js
│       ├── moderation-admin.js
│       ├── bot-admin.js
│       └── dashboard.js
├── dashboard/
│   ├── server.js
│   └── public/
│       ├── index.html
│       ├── styles.css
│       └── script.js
├── interaction/
├── main/
├── index.js
├── deploy-commands.js
├── package.json
├── config.json
├── env.example
└── README.md
```

## Security Notes

- **Admin Commands**: Only the bot owner (OWNER_ID) can use admin commands
- **Dashboard Admin**: Admin panel requires token authentication
- **Eval Command**: The eval command can execute arbitrary JavaScript code. Use with extreme caution
- **Database Clear**: The database clear command will permanently delete all economy data
- **Force Commands**: Admin moderation commands bypass permission checks
- **Gambling**: Casino games are for entertainment. Set responsible limits!
- **Dashboard Security**: Keep your admin token private and secure

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the ISC License. 