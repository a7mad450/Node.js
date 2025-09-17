const { Client, GatewayIntentBits, Partials, EmbedBuilder, PermissionsBitField } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, getVoiceConnection } = require('@discordjs/voice');
const ytdl = require('ytdl-core');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates
    ],
    partials: [Partials.Channel]
});

// ===============================
// ⚠️ PUT YOUR TOKEN HERE
const TOKEN = "tokenheree "
  ;

// Channel IDs
const WELCOME_CHANNEL_ID = "1289939208647081996";
const RULES_CHANNEL_ID = "1289939208647081998";
const MUSIC_CHANNEL_ID = "1289939210245246996";
const AUTO_REACT_CHANNELS = ["1289939209339273239","1289939209339273237"];
const APPLICATION_CHANNEL_ID = "123456789012345678"; // Replace with your CV channel IDi

const REQUIRED_GUILD_NAME = "PROVE ESPORT";
// ===============================

// ========== Welcome ==========
client.on('guildMemberAdd', async member => {
    const ch = member.guild.channels.cache.get(WELCOME_CHANNEL_ID);
    if(ch){
        const embed = new EmbedBuilder()
            .setTitle('👋 بەخێربێیت!')
            .setDescription(`${member} بەخێربێیت بۆ **${member.guild.name}** 🌹`)
            .setColor(0x00ff00)
            .setThumbnail(member.displayAvatarURL({ dynamic: true }));
        ch.send({ embeds: [embed] });
    }
    try {
        await member.send(`سڵاو ${member.user.username}! بەخێربێیت بۆ ${member.guild.name}.\nتکایە سەیری یاسا بکە لە <#${RULES_CHANNEL_ID}> 🌐`);
    } catch {}
});

// ========== Auto React & Respond ==========
client.on('messageCreate', async message => {
    if(message.author.bot) return;

    if(AUTO_REACT_CHANNELS.includes(message.channel.id)){
        try { await message.react('✅'); await message.react('👀'); } catch {}
    }

    if(message.content.toLowerCase().includes('slaw') || message.content.includes('سلام')){
        message.channel.send(`سڵاو ${message.author} 😊`);
    }
});

// ========== Commands ==========
client.on('messageCreate', async message => {
    if(message.author.bot) return;
    const args = message.content.trim().split(/ +/g);
    const command = args.shift().toLowerCase();

    // Kick
    if(command === '!kick'){
        if(!message.member.permissions.has(PermissionsBitField.Flags.KickMembers)) return message.reply("❌ Permission denied");
        const member = message.mentions.members.first();
        if(!member) return message.reply("❌ تکایە مێمبەرێک بنوسە");
        const reason = args.join(" ") || "هیچ هۆکاری نییە";
        await member.kick(reason);
        message.channel.send(`✅ ${member} دەرکرا. هۆکار: ${reason}`);
    }

    // GiveRole
    if(command === '!giverole'){
        if(!message.member.permissions.has(PermissionsBitField.Flags.ManageRoles)) return message.reply("❌ Permission denied");
        const member = message.mentions.members.first();
        const role = message.mentions.roles.first();
        if(!member || !role) return message.reply("❌ مێمبەر یان ڕۆڵ نوسراوە");
        await member.roles.add(role);
        message.channel.send(`🎭 ڕۆڵ ${role.name} دراوە بۆ ${member}`);
    }

    // RemoveRole
    if(command === '!removerole'){
        if(!message.member.permissions.has(PermissionsBitField.Flags.ManageRoles)) return message.reply("❌ Permission denied");
        const member = message.mentions.members.first();
        const role = message.mentions.roles.first();
        if(!member || !role) return message.reply("❌ مێمبەر یان ڕۆڵ نوسراوە");
        await member.roles.remove(role);
        message.channel.send(`🗑️ ڕۆڵ ${role.name} لابرا لە ${member}`);
    }

    // Set Rules
    if(command === '!setrules'){
        if(!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) return message.reply("❌ Permission denied");
        const text = args.join(" ");
        const ch = message.guild.channels.cache.get(RULES_CHANNEL_ID);
        if(ch){
            const embed = new EmbedBuilder().setTitle('📜 یاساکان').setDescription(text).setColor(0xe74c3c);
            ch.send({ embeds: [embed] });
            message.channel.send("✅ یاساکانت نێردرا.");
        }
    }

    // Music: join
    if(command === '!join'){
        if(!message.member.voice.channel) return message.reply("❌ تکایە لە ڤوایس بیت");
        joinVoiceChannel({
            channelId: message.member.voice.channel.id,
            guildId: message.guild.id,
            adapterCreator: message.guild.voiceAdapterCreator,
        });
        message.channel.send("🎶 بۆت داخڵی ڤوایس بوو");
    }

    // Music: play
    if(command === '!play'){
        if(!message.member.voice.channel) return message.reply("❌ تکایە لە ڤوایس بیت");
        const url = args[0]; if(!url) return message.reply("❌ تکایە لینک بنوسە");
        const connection = getVoiceConnection(message.guild.id);
        if(!connection) return message.reply("❌ بۆت نیشتە لە ڤوایس");
        const stream = ytdl(url, { filter: 'audioonly' });
        const resource = createAudioResource(stream);
        const player = createAudioPlayer();
        connection.subscribe(player);
        player.play(resource);
        message.channel.send(`▶️ ئێستا دەخواتە: ${url}`);
    }

    // Music: stop
    if(command === '!stop'){
        const connection = getVoiceConnection(message.guild.id);
        if(connection) connection.destroy();
        message.channel.send("⏹️ بۆت لە ڤوایس دەرچوو");
    }

    // Application
    if(command === '!apply'){
        const questions = ["👤 ناوت چیه؟","📛 ناسناوت؟","📱 جۆری مۆبایل؟","🎂 تەمەن؟"];
        const answers = [];
        let i = 0;
        const filter = m => m.author.id === message.author.id;
        const ask = async () => {
            if(i >= questions.length){
                const ch = client.channels.cache.get(APPLICATION_CHANNEL_ID);
                if(ch){
                    const embed = new EmbedBuilder().setTitle('📝 داواکارى نوێ').setColor(0x3498db);
                    for(let j=0;j<questions.length;j++) embed.addFields({ name: questions[j], value: answers[j] });
                    ch.send({ embeds: [embed] });
                    message.channel.send("✅ زانیاریەکانت نێردرا بۆ کەنال.");
                }
                return;
            }
            message.channel.send(questions[i]);
            const collector = message.channel.createMessageCollector({ filter, max: 1, time: 60000 });
            collector.on('collect', m => { answers.push(m.content); i++; ask(); });
            collector.on('end', collected => { if(collected.size === 0) message.channel.send("⏰ کاتت بەسەرچوو. دوبارە هەوڵبدە."); });
        };
        ask();
    }
});

client.once('ready', () => {
    console.log(`✅ Bot ${client.user.tag} ready!`);
    client.guilds.cache.forEach(g => {
        if(!g.name.includes(REQUIRED_GUILD_NAME)) console.log(`⚠️ ئاگاداری: ناوی سێرڤەر (${g.name}) ناگونجێت بە ${REQUIRED_GUILD_NAME}`);
    });
});

client.login(TOKEN);
