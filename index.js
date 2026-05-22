require('dotenv').config();

const {
    Client,
    GatewayIntentBits,
    PermissionsBitField,
    ChannelType,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    SlashCommandBuilder,
    REST,
    Routes,
    StringSelectMenuBuilder
} = require('discord.js');

// =======================================
// إنشاء البوت
// =======================================

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent
    ]
});

// =======================================
// معرفات الكاتقريات
// =======================================

const CATEGORY_IDS = {

    support: '1506020715625713844',
    buy: '1506046196806844547',
    inquiry: '1506019269341745345'

};

// =======================================
// Ready
// =======================================

client.once('ready', () => {

    console.log(`✅ ${client.user.tag} جاهز`);

});

// =======================================
// أوامر السلاش
// =======================================

const commands = [

    new SlashCommandBuilder()
    .setName('panel')
    .setDescription('ارسال لوحة التذاكر')

].map(cmd => cmd.toJSON());

// =======================================
// تسجيل الأوامر
// =======================================

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {

    try {

        console.log('⌛ تسجيل الاوامر...');

        await rest.put(
            Routes.applicationGuildCommands(
                process.env.CLIENT_ID,
                process.env.GUILD_ID
            ),
            { body: commands }
        );

        console.log('✅ تم تسجيل الاوامر');

    } catch (err) {

        console.log(err);

    }

})();

// =======================================
// Interaction Create
// =======================================

client.on('interactionCreate', async interaction => {

    try {

        // ===================================
        // أوامر السلاش
        // ===================================

        if (interaction.isChatInputCommand()) {

            // ===============================
            // panel
            // ===============================

            if (interaction.commandName === 'panel') {

                const embed = new EmbedBuilder()
                .setTitle('🎫 نظام التذاكر')
                .setDescription(`
مرحبا بك في نظام التذاكر

اضغط الزر بالاسفل لفتح تذكرة
                `)
                .setColor('#2b2d31')
                .setThumbnail(interaction.guild.iconURL())
                .setImage('https://media.discordapp.net/attachments/1365381069779505235/1506378498443444345/2026-05-19_120225.png?ex=6a11578d&is=6a10060d&hm=b4ecedc76380e6833b89a974be0ea8101780dcfe8b40aafdebe4a0dcb3cdc07b&=&format=webp&quality=lossless');

                const row = new ActionRowBuilder()
                .addComponents(

                    new ButtonBuilder()
                    .setCustomId('open_ticket')
                    .setLabel('فتح تذكرة')
                    .setEmoji('🎫')
                    .setStyle(ButtonStyle.Primary)

                );

                await interaction.channel.send({
                    embeds: [embed],
                    components: [row]
                });

                return interaction.reply({
                    content: '✅ تم ارسال لوحة التذاكر',
                    ephemeral: true
                });

            }

        }

        // ===================================
        // الأزرار
        // ===================================

        if (interaction.isButton()) {

            // ===============================
            // فتح التذكرة
            // ===============================

            if (interaction.customId === 'open_ticket') {

                const existing = interaction.guild.channels.cache.find(
                    c => c.name === `ticket-${interaction.user.username}`
                );

                if (existing) {

                    return interaction.reply({
                        content: '❌ لديك تذكرة مفتوحة بالفعل',
                        ephemeral: true
                    });

                }

                const channel = await interaction.guild.channels.create({

                    name: `ticket-${interaction.user.username}`,

                    type: ChannelType.GuildText,

                    parent: CATEGORY_IDS.support,

                    permissionOverwrites: [

                        {
                            id: interaction.guild.id,
                            deny: [
                                PermissionsBitField.Flags.ViewChannel
                            ]
                        },

                        {
                            id: interaction.user.id,
                            allow: [
                                PermissionsBitField.Flags.ViewChannel,
                                PermissionsBitField.Flags.SendMessages,
                                PermissionsBitField.Flags.ReadMessageHistory
                            ]
                        }

                    ]

                });

                const embed = new EmbedBuilder()
                .setTitle('🎫 تم فتح التذكرة')
                .setDescription(`
مرحبا ${interaction.user}

يرجى شرح طلبك بالتفصيل.
                `)
                .setColor('Green')
                .setThumbnail(
                    interaction.user.displayAvatarURL()
                )
                .addFields(
                    {
                        name: '👤 صاحب التذكرة',
                        value: `${interaction.user.tag}`
                    }
                )
                .setFooter({
                    text: `ID: ${interaction.user.id}`
                });

                const row = new ActionRowBuilder()
                .addComponents(

                    new ButtonBuilder()
                    .setCustomId('close_ticket')
                    .setLabel('اغلاق')
                    .setEmoji('🔒')
                    .setStyle(ButtonStyle.Danger),

                    new ButtonBuilder()
                    .setCustomId('add_member')
                    .setLabel('اضافة عضو')
                    .setEmoji('➕')
                    .setStyle(ButtonStyle.Success),

                    new ButtonBuilder()
                    .setCustomId('transfer_ticket_button')
                    .setLabel('تحويل التذكرة')
                    .setEmoji('📂')
                    .setStyle(ButtonStyle.Primary)

                );

                await channel.send({
                    content: `${interaction.user}`,
                    embeds: [embed],
                    components: [row]
                });

                return interaction.reply({
                    content: `✅ تم فتح التذكرة ${channel}`,
                    ephemeral: true
                });

            }

            // ===============================
            // اغلاق التذكرة
            // ===============================

            if (interaction.customId === 'close_ticket') {

                await interaction.reply({
                    content: '🗑️ سيتم حذف التذكرة بعد 5 ثواني'
                });

                setTimeout(() => {

                    interaction.channel.delete().catch(() => {});

                }, 5000);

            }

            // ===============================
            // اضافة عضو
            // ===============================

            if (interaction.customId === 'add_member') {

                await interaction.reply({
                    content: '✍️ اكتب ايدي العضو داخل الشات',
                    ephemeral: true
                });

                const filter = m =>
                m.author.id === interaction.user.id;

                const collector =
                interaction.channel.createMessageCollector({

                    filter,
                    max: 1,
                    time: 30000

                });

                collector.on('collect', async msg => {

                    const member =
                    interaction.guild.members.cache.get(
                        msg.content
                    );

                    if (!member) {

                        return interaction.channel.send(
                            '❌ العضو غير موجود'
                        );

                    }

                    await interaction.channel
                    .permissionOverwrites
                    .edit(member.id, {

                        ViewChannel: true,
                        SendMessages: true

                    });

                    interaction.channel.send(
                        `✅ تم اضافة ${member}`
                    );

                });

            }

            // ===============================
            // تحويل التذكرة
            // ===============================

            if (interaction.customId === 'transfer_ticket_button') {

                const menu = new StringSelectMenuBuilder()
                .setCustomId('transfer_ticket')
                .setPlaceholder('اختر القسم')
                .addOptions([
                    {
                        label: 'شراء',
                        value: 'buy',
                        emoji: '🛒'
                    },
                    {
                        label: 'استفسار',
                        value: 'inquiry',
                        emoji: '❓'
                    },
                    {
                        label: 'دعم فني',
                        value: 'support',
                        emoji: '🛠️'
                    }
                ]);

                const row = new ActionRowBuilder()
                .addComponents(menu);

                return interaction.reply({
                    content: 'اختر القسم الجديد',
                    components: [row],
                    ephemeral: true
                });

            }

        }

        // ===================================
        // Select Menu
        // ===================================

        if (interaction.isStringSelectMenu()) {

            if (interaction.customId === 'transfer_ticket') {

                const value = interaction.values[0];

                // ===========================
                // شراء
                // ===========================

                if (value === 'buy') {

                    await interaction.channel.setParent(
                        CATEGORY_IDS.buy
                    );

                    await interaction.channel.setName(
                        `buy-${interaction.user.username}`
                    );

                }

                // ===========================
                // استفسار
                // ===========================

                if (value === 'inquiry') {

                    await interaction.channel.setParent(
                        CATEGORY_IDS.inquiry
                    );

                    await interaction.channel.setName(
                        `inquiry-${interaction.user.username}`
                    );

                }

                // ===========================
                // دعم
                // ===========================

                if (value === 'support') {

                    await interaction.channel.setParent(
                        CATEGORY_IDS.support
                    );

                    await interaction.channel.setName(
                        `support-${interaction.user.username}`
                    );

                }

                return interaction.reply({
                    content: '✅ تم تحويل التذكرة',
                    ephemeral: true
                });

            }

        }

    } catch (err) {

        console.log(err);

        if (!interaction.replied) {

            interaction.reply({
                content: '❌ حدث خطأ',
                ephemeral: true
            }).catch(() => {});

        }

    }

});

// =======================================
// تشغيل البوت
// =======================================

client.login(process.env.TOKEN);