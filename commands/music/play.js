const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus, NoSubscriberBehavior } = require('@discordjs/voice');
const play = require('play-dl');

module.exports = {
    name: 'play',
    description: 'Play music from YouTube, Spotify, or SoundCloud',
    aliases: ['p'],
    async execute(interaction, args) {
        // Handle slash command
        if (interaction.isCommand()) {
            const query = interaction.options.getString('query');
            const autoplay = interaction.options.getBoolean('autoplay') || false;
            
            await handlePlay(interaction, query, autoplay);
            return;
        }

        // Handle message command
        const message = interaction;
        const query = args.join(' ');
        
        if (!query) {
            return message.reply('Please provide a song name or URL!');
        }

        await handlePlay(message, query, false);
    },
    data: new SlashCommandBuilder()
        .setName('play')
        .setDescription('Play music from YouTube, Spotify, or SoundCloud')
        .addStringOption(option =>
            option.setName('query')
                .setDescription('Song name or URL')
                .setRequired(true))
        .addBooleanOption(option =>
            option.setName('autoplay')
                .setDescription('Enable autoplay for similar songs'))
};

async function handlePlay(interaction, query, autoplay) {
    const voiceChannel = interaction.member?.voice?.channel;
    
    if (!voiceChannel) {
        return interaction.reply({ 
            content: 'You need to be in a voice channel to play music!', 
            ephemeral: true 
        });
    }

    try {
        await interaction.reply({ content: '🔍 Searching for your song...', ephemeral: true });

        // Get queue for this guild
        const queue = getQueue(interaction.guild.id);
        
        // Check if it's a URL or search query
        let songInfo;
        if (play.yt_validate(query) === 'video') {
            songInfo = await play.video_info(query);
        } else if (play.yt_validate(query) === 'playlist') {
            const playlist = await play.playlist_info(query);
            const videos = await playlist.all();
            
            // Add all playlist songs to queue
            for (let i = 0; i < videos.length; i++) {
                const video = videos[i];
                const song = {
                    title: video.title,
                    url: video.url,
                    duration: video.durationInSec,
                    thumbnail: video.thumbnails[0].url,
                    requestedBy: interaction.user.id
                };
                queue.songs.push(song);
            }
            
            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('📜 Playlist Added')
                .setDescription(`Added **${videos.length} songs** from **${playlist.title}**`)
                .addFields(
                    { name: 'Playlist', value: playlist.title, inline: true },
                    { name: 'Songs Added', value: videos.length.toString(), inline: true },
                    { name: 'Queue Length', value: queue.songs.length.toString(), inline: true }
                )
                .setThumbnail(playlist.thumbnails[0].url)
                .setTimestamp();
            
            await interaction.editReply({ content: '', embeds: [embed] });
            
            if (!queue.playing) {
                playNext(interaction.guild.id);
            }
            return;
        } else if (play.sp_validate(query) === 'track') {
            const track = await play.spotify(query);
            songInfo = await play.search(track.name + ' ' + track.artists[0].name, { limit: 1 });
            songInfo = songInfo[0];
        } else {
            // Search YouTube
            const searchResults = await play.search(query, { limit: 1 });
            if (!searchResults.length) {
                return interaction.editReply('❌ No songs found!');
            }
            songInfo = searchResults[0];
        }

        const song = {
            title: songInfo.title,
            url: songInfo.url,
            duration: songInfo.durationInSec,
            thumbnail: songInfo.thumbnails[0].url,
            requestedBy: interaction.user.id
        };

        queue.songs.push(song);

        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('🎵 Song Added to Queue')
            .setDescription(`**${song.title}**`)
            .addFields(
                { name: 'Duration', value: formatDuration(song.duration), inline: true },
                { name: 'Position', value: `#${queue.songs.length}`, inline: true },
                { name: 'Requested by', value: `<@${song.requestedBy}>`, inline: true }
            )
            .setThumbnail(song.thumbnail)
            .setTimestamp();

        if (autoplay) {
            queue.autoplay = true;
            embed.addFields({ name: '🔄 Autoplay', value: 'Enabled', inline: true });
        }

        await interaction.editReply({ content: '', embeds: [embed] });

        if (!queue.playing) {
            playNext(interaction.guild.id);
        }

    } catch (error) {
        console.error('Error playing song:', error);
        await interaction.editReply('❌ Error playing song!');
    }
}

// Queue management
const queues = new Map();

function getQueue(guildId) {
    if (!queues.has(guildId)) {
        queues.set(guildId, {
            songs: [],
            playing: false,
            volume: 100,
            autoplay: false,
            loop: false,
            connection: null,
            player: null
        });
    }
    return queues.get(guildId);
}

async function playNext(guildId) {
    const queue = getQueue(guildId);
    const guild = client.guilds.cache.get(guildId);
    
    if (!queue.songs.length) {
        queue.playing = false;
        return;
    }

    const song = queue.songs[0];
    queue.playing = true;

    try {
        // Get the voice channel from the first user who requested a song
        const voiceChannel = guild.members.cache.get(song.requestedBy)?.voice?.channel;
        if (!voiceChannel) {
            console.log('User not in voice channel, skipping song');
            queue.songs.shift();
            playNext(guildId);
            return;
        }

        // Join voice channel if not already connected
        if (!queue.connection) {
            queue.connection = joinVoiceChannel({
                channelId: voiceChannel.id,
                guildId: guildId,
                adapterCreator: guild.voiceAdapterCreator,
            });
        }

        // Create player if not exists
        if (!queue.player) {
            queue.player = createAudioPlayer({
                behaviors: {
                    noSubscriber: NoSubscriberBehavior.Play
                }
            });
            queue.connection.subscribe(queue.player);
        }

        // Get stream
        const stream = await play.stream(song.url);
        const resource = createAudioResource(stream.stream, {
            inputType: stream.type,
            inlineVolume: true
        });
        resource.volume.setVolume(queue.volume / 100);

        queue.player.play(resource);

        // Player event handlers
        queue.player.on(AudioPlayerStatus.Playing, () => {
            console.log(`Now playing: ${song.title}`);
        });

        queue.player.on(AudioPlayerStatus.Idle, async () => {
            if (queue.loop) {
                // Loop current song
                queue.songs.push(queue.songs.shift());
            } else {
                // Remove current song
                queue.songs.shift();
            }

            if (queue.songs.length > 0) {
                playNext(guildId);
            } else if (queue.autoplay) {
                // Autoplay similar songs
                await autoplayNext(guildId);
            } else {
                // Disconnect after delay
                setTimeout(() => {
                    if (queue.songs.length === 0) {
                        queue.connection.destroy();
                        queue.playing = false;
                    }
                }, 300000); // 5 minutes
            }
        });

        queue.player.on('error', error => {
            console.error('Player error:', error);
            queue.songs.shift();
            playNext(guildId);
        });

    } catch (error) {
        console.error('Error playing next song:', error);
        queue.songs.shift();
        playNext(guildId);
    }
}

async function autoplayNext(guildId) {
    const queue = getQueue(guildId);
    
    if (!queue.songs.length) return;

    try {
        const currentSong = queue.songs[0];
        const searchResults = await play.search(currentSong.title, { limit: 5 });
        
        // Filter out the current song and add random similar song
        const similarSongs = searchResults.filter(song => song.url !== currentSong.url);
        if (similarSongs.length > 0) {
            const randomSong = similarSongs[Math.floor(Math.random() * similarSongs.length)];
            const song = {
                title: randomSong.title,
                url: randomSong.url,
                duration: randomSong.durationInSec,
                thumbnail: randomSong.thumbnails[0].url,
                requestedBy: 'Autoplay'
            };
            queue.songs.push(song);
        }
    } catch (error) {
        console.error('Autoplay error:', error);
    }
}

function formatDuration(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// Export for other commands
module.exports.queues = queues;
module.exports.getQueue = getQueue;
module.exports.playNext = playNext; 