
require('dotenv').config();

const {
    Client,
    GatewayIntentBits,
    Events,
    REST,
    Routes,
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
    EmbedBuilder
} = require('discord.js');

const fs = require('fs');

// --------------------------------
// BOT SETUP
// --------------------------------

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// --------------------------------
// WELCOME SETTINGS
// --------------------------------

const SETTINGS_FILE = './welcomeChannels.json';

if (!fs.existsSync(SETTINGS_FILE)) {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify({}, null, 4));
}

let settings = JSON.parse(
    fs.readFileSync(SETTINGS_FILE, 'utf8')
);

function saveSettings() {
    fs.writeFileSync(
        SETTINGS_FILE,
        JSON.stringify(settings, null, 4)
    );
}

// --------------------------------
// MARO DATA
// --------------------------------

const DATA_FILE = './maroData.json';

if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(
        DATA_FILE,
        JSON.stringify({ guildCalls: {} }, null, 4)
    );
}

let maroData = JSON.parse(
    fs.readFileSync(DATA_FILE, 'utf8')
);

if (!maroData.guildCalls) {
    maroData.guildCalls = {};
}

function saveMaroData() {
    fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(maroData, null, 4)
    );
}

// --------------------------------
// MARO 1: SLIGHTLY STUPID
// 0-19 CALLS
// --------------------------------

const MARO_1 = [
    'I am the thunder and lighting of lava and hi',
    '1+1 = 2 btw',
    'i am 1% potato and i am 99% shgetti',
    'my integer limit is spaghetti :)',
    'OMGOMGOMGOMGOMGOMG free rooooooobuuuuxxxxxxx',
    '1, 2, 3 am coconut water',
    'Tree is dumb'
];

// --------------------------------
// MARO 2: KEYBOARD CORRUPTION
// 20-49 CALLS
// --------------------------------

const MARO_2 = [
    'I2FDHB9UE2F9UE2FGB92EBF9G\n2JE\nO2JFO2JF02OJFJOFOJ23EOJHFOH2EFH2E-J090H23ER0T9H8',

    '2POTJGH9824T98G42HG892G8H208EGFH208EGH082E',

    '2HG982E9G80H29E8G982E98TFGH23E89FTGY2893EYTG8924YTG9EH98TFH8TGFH2HF89213GFTGH2HFG982EH9GF8HE9FGG2E9GFH2EHFUQEH9FH9UEFHU9WEQHUHUFQEH9UFE9UHEQF9UHFQH9UEQFE9HUF9HU9UHFE9UHFQE9UHE9UHF9UEHQEFQ9UHFE9QUHF9UHEFE9HUWF9UHE9HUWE9F9W9HUW9UHWFE9HE9HUFWEUWFE9HUFWE9HUFEW9HUFWE HI',

    '1234567891011121314151617181920212223242526272829303132333435363738394041424344454647484950515253545556575859 ok hi',

    'ifkokkokofokokokkofkokokofkokoofokkoguwedcfcdghihgb9iouh0ijkidfguiguguugudhijjojojfhugg7yfgdfvihifhihifhihfihfihfhhgiejokpl[pewrgfhgjewrikhewiughiwhjgiewhigwhyeihgfihwhiidfihhisdihfihihfhidsihfhifisihhidfhshdifihhidhifihdsifhihidsihfhihihiwiihfehiewihfihhiwehifhiehihifiewhhfiewifhwehhfehwhfihiewhfhiewhfhiewfhewhhifddhiiiiiiiii',

    'uwu'
];

// --------------------------------
// MARO 3: BEYOND REPAIR
// 50+ CALLS
// --------------------------------

const MARO_3 = [
    "I'm friends with the color green AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA and i'm the color red AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",

    'Hey my discord gamer lets get ready for the amuzzzing adventure ahead....',

    'hi',

    // Discord has a 2000 character message limit.
    // This creates a giant scream without exceeding it.
    'A'.repeat(1500),

    'sucks to sucks kid',

    'filling up water bottle with coco water saacccccckkkkkk'
];

// --------------------------------
// RANDOM RESPONSE PICKER
// --------------------------------

function getRandomResponse(responses) {
    const index = Math.floor(Math.random() * responses.length);

    return responses[index];
}

function getMaroResponse(calls) {
    if (calls >= 50) {
        return {
            stage: 3,
            response: getRandomResponse(MARO_3)
        };
    }

    if (calls >= 20) {
        return {
            stage: 2,
            response: getRandomResponse(MARO_2)
        };
    }

    return {
        stage: 1,
        response: getRandomResponse(MARO_1)
    };
}

// --------------------------------
// SPAGHETTI IMAGE
// --------------------------------

const SPAGHETTI_IMAGE =
    'https://commons.wikimedia.org/wiki/Special:FilePath/Plate_of_Spaghetti.jpg';

// --------------------------------
// SLASH COMMANDS
// --------------------------------

const commands = [
    new SlashCommandBuilder()
        .setName('setwelcome')
        .setDescription('Choose where Maro sends its welcome message.')
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ManageGuild
        )
        .addChannelOption(option =>
            option
                .setName('channel')
                .setDescription('The channel Maro should use.')
                .addChannelTypes(
                    ChannelType.GuildText,
                    ChannelType.GuildAnnouncement
                )
                .setRequired(true)
        ),

    new SlashCommandBuilder()
        .setName('spaghetti')
        .setDescription('spageti.')
];

// --------------------------------
// REGISTER COMMANDS
// --------------------------------

const rest = new REST({ version: '10' }).setToken(
    process.env.DISCORD_TOKEN
);

async function registerCommands() {
    try {
        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID),
            {
                body: commands.map(command => command.toJSON())
            }
        );

        console.log('Maro commands registered!');
    } catch (error) {
        console.error('Command registration failed:', error);
    }
}

// --------------------------------
// BOT READY
// --------------------------------

client.once(Events.ClientReady, async () => {
    console.log(`Maro is online as ${client.user.tag}!`);

    await registerCommands();
});

// --------------------------------
// MARO JOINS A SERVER
// --------------------------------

client.on(Events.GuildCreate, async guild => {
    try {
        const owner = await guild.fetchOwner();

        await owner.send(
            'hi ownar of sarvor\n' +
            'i am maro. i am here to sapor maro broters com to sav day.\n\n' +
            'pik a chanel foor me uusing:\n' +
            '`/setwelcome channel:#your-channel`\n\n' +
            'thanck u foor instal maro\n' +
            '-# Maro Security System v0.0000002'
        );

        console.log(`Sent installation message to ${guild.name}.`);
    } catch (error) {
        console.log(`Could not DM the owner of ${guild.name}.`);
    }
});

// --------------------------------
// HEY MARO DETECTION
// --------------------------------

const cooldowns = new Map();

const COOLDOWN_MS = 5000;

client.on(Events.MessageCreate, async message => {
    if (message.author.bot) return;
    if (!message.guild) return;

    // Detect messages starting with "hey maro".
    const match = message.content.match(
        /^\s*hey maro\b[\s,:;.!?—-]*(.*)$/i
    );

    if (!match) return;

    // Individual user cooldown.
    const cooldownKey =
        `${message.guildId}-${message.author.id}`;

    const now = Date.now();
    const lastCall = cooldowns.get(cooldownKey) || 0;

    if (now - lastCall < COOLDOWN_MS) return;

    cooldowns.set(cooldownKey, now);

    // Increase this server's call count.
    const guildId = message.guildId;

    maroData.guildCalls[guildId] =
        (maroData.guildCalls[guildId] || 0) + 1;

    const calls = maroData.guildCalls[guildId];

    saveMaroData();

    // Pick a response from the current stage.
    const maro = getMaroResponse(calls);

    console.log(
        `Maro called in ${message.guild.name} | ` +
        `Calls: ${calls} | Stage: ${maro.stage}`
    );

    try {
        await message.reply(maro.response);
    } catch (error) {
        console.error('Maro could not send his response:', error);
    }
});

// --------------------------------
// COMMAND HANDLER
// --------------------------------

client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand()) return;

    // SPAGHETTI COMMAND
    if (interaction.commandName === 'spaghetti') {
        const spaghettiEmbed = new EmbedBuilder()
            .setTitle('spageti')
            .setImage(SPAGHETTI_IMAGE)
            .setFooter({
                text: 'Maro Culinary Inteligence'
            });

        return interaction.reply({
            embeds: [spaghettiEmbed]
        });
    }

    // SETWELCOME COMMAND
    if (interaction.commandName === 'setwelcome') {
        if (
            !interaction.memberPermissions?.has(
                PermissionFlagsBits.ManageGuild
            )
        ) {
            return interaction.reply({
                content: 'u cannot config maro. ask a servar admin.',
                ephemeral: true
            });
        }

        const channel = interaction.options.getChannel('channel');

        const botMember =
            interaction.guild.members.me ||
            await interaction.guild.members.fetchMe();

        const permissions = channel.permissionsFor(botMember);

        if (
            !permissions ||
            !permissions.has([
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages
            ])
        ) {
            return interaction.reply({
                content: 'maro cannot talk in that channel. give maro permission first.',
                ephemeral: true
            });
        }

        settings[interaction.guildId] = {
            welcomeChannelId: channel.id
        };

        saveSettings();

        await interaction.deferReply({ ephemeral: true });

await interaction.editReply({
    content: `maro neow hus aces tu ${channel} kid (backwards)`
});

        await channel.send(
            'hi ownar of sarvor\n' +
            'i am maro. i am here to sapor maro broters com to sav day.\n\n' +
            'thanck u foor instal maro\n' +
            '-# Maro Security System v0.0000002'
        );
    }
});

// --------------------------------
// LOGIN
// --------------------------------

client.login(process.env.DISCORD_TOKEN);
