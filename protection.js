
const { PermissionsBitField } = require('discord.js');

const spamTracker = new Map();
const punishedUsers = new Map();

const SETTINGS = {
    MESSAGE_LIMIT: 7,
    MESSAGE_WINDOW: 5000,

    MENTION_LIMIT: 6,

    SPAM_TIMEOUT: 30 * 1000,
    MENTION_TIMEOUT: 60 * 1000
};

function registerProtection(client) {
    client.on('messageCreate', async message => {
        if (!message.guild) return;
        if (message.author.bot) return;

        const member = message.member;

        if (!member) return;

        // Exempt trusted administrators
        if (
            member.permissions.has(PermissionsBitField.Flags.Administrator) ||
            member.permissions.has(PermissionsBitField.Flags.ManageGuild)
        ) {
            return;
        }

        const userId = message.author.id;
        const guildId = message.guild.id;
        const key = `${guildId}-${userId}`;

        // Prevent repeated punishments
        if (punishedUsers.has(key)) return;

        // Anti-mention spam
        const mentionCount = message.mentions.users.size;

        if (
            mentionCount >= SETTINGS.MENTION_LIMIT ||
            message.mentions.everyone
        ) {
            await punish(
                message,
                SETTINGS.MENTION_TIMEOUT,
                'Excessive mentions'
            );

            return;
        }

        // Anti-spam
        const now = Date.now();

        if (!spamTracker.has(key)) {
            spamTracker.set(key, []);
        }

        const timestamps = spamTracker.get(key);

        // Remove old message timestamps
        const recent = timestamps.filter(
            time => now - time < SETTINGS.MESSAGE_WINDOW
        );

        recent.push(now);
        spamTracker.set(key, recent);

        if (recent.length >= SETTINGS.MESSAGE_LIMIT) {
            await punish(
                message,
                SETTINGS.SPAM_TIMEOUT,
                'Message flooding'
            );

            spamTracker.delete(key);
        }
    });

    console.log('[MARO PROTECTION] Protection system loaded!');
}

async function punish(message, duration, reason) {
    const key = `${message.guild.id}-${message.author.id}`;

    punishedUsers.set(key, true);

    try {
        // Delete the triggering message
        await message.delete().catch(() => {});

        // Apply timeout
        await message.member.timeout(
            duration,
            `Maro Protection: ${reason}`
        );

        console.log(
            `[MARO PROTECTION] ${message.author.tag} timed out: ${reason}`
        );

    } catch (error) {
        console.error(
            '[MARO PROTECTION] Could not moderate user:',
            error.message
        );
    } finally {
        setTimeout(() => {
            punishedUsers.delete(key);
        }, duration);
    }
}

module.exports = registerProtection;
