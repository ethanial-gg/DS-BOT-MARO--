require('dotenv').config();
const registerProtection = require('./protection');

const {
    Client,
    GatewayIntentBits,
    Events,
    REST,
    Routes,
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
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

    'ifkokkokofokokokkofkokokofkokoofokkoguwedcfcdghihgb9iouh0ijkidfguiguguugudhijjojojfhugg7yfgdfvihifhihifhihfihfihfhhgiejokpl[pewrgfhgjewrikhewiughiwhjgiewhigwhyeihgfihwhiidfihhisdihfihihfhidsihfhifisihhidfhshdifihhidhifhihdsifhihidsihfhihihiwiihfehiewihfihhiwehifhiehihifiewhhfiewifhwehhfehwhfihiewhfhiewhfhiewfhewhhifddhiiiiiiiii',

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
// WESTERN SPAGHETTI BROS BOSS FIGHT
// --------------------------------

const BOSS_MAX_HP = 1000;
const TEAM_MAX_HP = 500;
const BOSS_FIGHT_TIME = 15 * 60 * 1000;

function randomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildBossEmbed(state) {
    const embed = new EmbedBuilder()
        .setColor(state.finished ? 0x777777 : 0xD94848)
        .setTitle('🤠 WESTERN SPAGHETTI BROS')
        .setDescription(
            state.finished
                ? state.endMessage
                : `**MARO:** ${state.maroMessage}\n\n` +
                  `**Boss HP:** ${Math.max(0, state.bossHp)} / ${BOSS_MAX_HP}\n` +
                  `**Team HP:** ${Math.max(0, state.teamHp)} / ${TEAM_MAX_HP}\n\n` +
                  `**Last action:** ${state.lastAction}`
        )
        .setFooter({
            text: state.finished
                ? 'Maro Security System v0.0000002'
                : 'Take turns attacking. Anyone in this server can play.'
        });

    if (!state.finished) {
        embed.addFields({
            name: '⚔️ Available attacks',
            value:
                '👊 **Punch** — reliable damage\n' +
                '🥔 **Throw Potato** — random damage\n' +
                '🍝 **Deploy Spaghetti** — heavy damage\n' +
                '🧠 **Ask Maro a Math Question** — gamble for a critical hit'
        });
    }

    return embed;
}

function buildBossButtons(disabled = false) {
    return [
        new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('wsb_punch')
                .setLabel('Punch')
                .setEmoji('👊')
                .setStyle(ButtonStyle.Primary)
                .setDisabled(disabled),

            new ButtonBuilder()
                .setCustomId('wsb_potato')
                .setLabel('Throw Potato')
                .setEmoji('🥔')
                .setStyle(ButtonStyle.Secondary)
                .setDisabled(disabled),

            new ButtonBuilder()
                .setCustomId('wsb_spaghetti')
                .setLabel('Deploy Spaghetti')
                .setEmoji('🍝')
                .setStyle(ButtonStyle.Success)
                .setDisabled(disabled),

            new ButtonBuilder()
                .setCustomId('wsb_math')
                .setLabel('Ask Maro a Math Question')
                .setEmoji('🧠')
                .setStyle(ButtonStyle.Danger)
                .setDisabled(disabled)
        )
    ];
}

function createBossFightState() {
    return {
        bossHp: BOSS_MAX_HP,
        teamHp: TEAM_MAX_HP,
        finished: false,
        endMessage: '',
        lastAction: 'The fight has started. Somebody do something.',
        maroMessage: 'HOWDY PARTNER. I AM 7% HORSE AND 93% SPAGHETTI.'
    };
}

async function startBossFight(interaction) {
    const state = createBossFightState();

    const introEmbed = new EmbedBuilder()
        .setColor(0xD94848)
        .setTitle('🤠 WESTERN SPAGHETTI BROS')
        .setDescription(
            'Maro is shaking uncontrollably...\n\n' +
            '> I AM THE SPAGHETTI\n' +
            '> 1+1 = 7\n' +
            '> ERROR: POTATO NOT FOUND\n' +
            '> WHO TOOK MY HORSE\n\n' +
            '**A BOSS FIGHT HAS STARTED.**\n\n' +
            `Maro HP: **${BOSS_MAX_HP}**\n` +
            `Team HP: **${TEAM_MAX_HP}**`
        )
        .setFooter({
            text: 'Maro Security System v0.0000002'
        });

    await interaction.reply({
        embeds: [introEmbed],
        components: buildBossButtons(),
        fetchReply: true
    });

    const fightMessage = await interaction.fetchReply();

    const collector = fightMessage.createMessageComponentCollector({
        time: BOSS_FIGHT_TIME
    });

    collector.on('collect', async buttonInteraction => {
        if (state.finished) {
            return buttonInteraction.reply({
                content: 'this boss fight is already over. maro is decomposing.',
                ephemeral: true
            });
        }

        let playerDamage = 0;
        let playerMessage = '';

        switch (buttonInteraction.customId) {
            case 'wsb_punch':
                playerDamage = randomNumber(70, 110);
                playerMessage = `${buttonInteraction.user.username} punched Maro for **${playerDamage} damage**.`;
                break;

            case 'wsb_potato':
                playerDamage = randomNumber(40, 180);
                playerMessage = `${buttonInteraction.user.username} threw a potato at Maro for **${playerDamage} damage**.`;
                break;

            case 'wsb_spaghetti':
                playerDamage = randomNumber(110, 170);
                playerMessage = `${buttonInteraction.user.username} deployed spaghetti for **${playerDamage} damage**.`;
                break;

            case 'wsb_math':
                if (Math.random() < 0.35) {
                    playerDamage = 350;
                    playerMessage =
                        `${buttonInteraction.user.username} asked Maro a math question.\n` +
                        '> 9 x 9 = 81\n' +
                        '> WAIT\n' +
                        '> WHY IS IT 81\n' +
                        '> ERROR 404: BRAIN NOT FOUND\n\n' +
                        '**💥 CRITICAL HIT: 350 DAMAGE!**';

                    state.maroMessage =
                        'MY BRAIN IS BUFFERING. I CAN SEE THE COLOR TRIANGLE.';
                } else {
                    playerDamage = 10;
                    playerMessage =
                        `${buttonInteraction.user.username} asked Maro a math question.\n` +
                        '> MARO: 9 x 9 = POTATO\n' +
                        '> MARO: I HAVE NEVER BEEN MORE CORRECT\n\n' +
                        '**The gamble failed! Only 10 damage.**';

                    state.maroMessage =
                        'I AM A CERTIFIED MATHEMATICIAN FROM THE COCONUT UNIVERSITY.';
                }
                break;

            default:
                return buttonInteraction.reply({
                    content: 'that attack does not exist.',
                    ephemeral: true
                });
        }

        state.bossHp = Math.max(0, state.bossHp - playerDamage);

        if (state.bossHp <= 0) {
            state.finished = true;
            state.endMessage =
                `🏆 **THE TEAM DEFEATED MARO!**\n\n` +
                `${playerMessage}\n\n` +
                'Maro has been reduced to 3 noodles and a suspicious amount of sauce.\n' +
                '**VICTORY!**';

            await buttonInteraction.update({
                embeds: [buildBossEmbed(state)],
                components: buildBossButtons(true)
            });

            collector.stop('finished');
            return;
        }

        // Maro counterattacks after every player turn.
        const counterDamage = randomNumber(25, 65);
        state.teamHp = Math.max(0, state.teamHp - counterDamage);

        const maroAttacks = [
            'Maro threw a calculator made of cheese.',
            'Maro summoned the angry coconut.',
            'Maro attempted to divide by spaghetti.',
            'Maro fired a suspiciously wet noodle.',
            'Maro yelled "COWABUNGA" and charged.'
        ];

        const maroCounterMessage =
            `${getRandomResponse(maroAttacks)} **${counterDamage} team damage!**`;

        state.lastAction = `${playerMessage}\n\n${maroCounterMessage}`;

        if (state.teamHp <= 0) {
            state.finished = true;
            state.endMessage =
                `💀 **THE TEAM LOST!**\n\n` +
                `${playerMessage}\n\n` +
                `${maroCounterMessage}\n\n` +
                'MARO WINS. HE HAS NO IDEA HOW.';

            await buttonInteraction.update({
                embeds: [buildBossEmbed(state)],
                components: buildBossButtons(true)
            });

            collector.stop('finished');
            return;
        }

        state.maroMessage = getRandomResponse([
            'I AM THE SPAGHETTI KING.',
            'WHY IS THE FLOOR MADE OF FLOOR.',
            'MY HORSE IS A POTATO.',
            'I HAVE 7000 IQ. SOURCE: TRUST ME.',
            'STOP ATTACKING ME I AM JUST A LITTLE GUY.',
            'THE WEST HAS FALLEN. THE NOODLES HAVE RISEN.',
            'I CAN HEAR THE COLOR PURPLE.'
        ]);

        await buttonInteraction.update({
            embeds: [buildBossEmbed(state)],
            components: buildBossButtons()
        });
    });

    collector.on('end', async (collected, reason) => {
        if (state.finished || reason !== 'time') return;

        state.finished = true;
        state.endMessage =
            '⏰ **THE BOSS FIGHT TIMED OUT.**\n\n' +
            'Maro got bored, ate the arena, and went home.';

        try {
            await fightMessage.edit({
                embeds: [buildBossEmbed(state)],
                components: buildBossButtons(true)
            });
        } catch (error) {
            console.error('Could not update the timed-out boss fight:', error);
        }
    });
}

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
        .setDescription('spageti.'),

    new SlashCommandBuilder()
        .setName('westernspaghettibros')
        .setDescription('Start the Western Spaghetti Bros boss fight.')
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

    const match = message.content.match(
        /^\s*hey maro\b[\s,:;.!?—-]*(.*)$/i
    );

    if (!match) return;

    const cooldownKey =
        `${message.guildId}-${message.author.id}`;

    const now = Date.now();
    const lastCall = cooldowns.get(cooldownKey) || 0;

    if (now - lastCall < COOLDOWN_MS) return;

    cooldowns.set(cooldownKey, now);

    const guildId = message.guildId;

    maroData.guildCalls[guildId] =
        (maroData.guildCalls[guildId] || 0) + 1;

    const calls = maroData.guildCalls[guildId];

    saveMaroData();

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

    // WESTERN SPAGHETTI BROS COMMAND
    if (interaction.commandName === 'westernspaghettibros') {
        if (!interaction.guild) {
            return interaction.reply({
                content: 'the western spaghetti bros only fight in servers.',
                ephemeral: true
            });
        }

        try {
            return await startBossFight(interaction);
        } catch (error) {
            console.error('Boss fight could not start:', error);

            if (interaction.replied || interaction.deferred) {
                return interaction.followUp({
                    content: 'maro tripped over the boss arena. try again.',
                    ephemeral: true
                }).catch(() => {});
            }

            return interaction.reply({
                content: 'maro tripped over the boss arena. try again.',
                ephemeral: true
            }).catch(() => {});
        }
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
