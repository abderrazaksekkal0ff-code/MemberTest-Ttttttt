const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const bannerData = {
  imageUrl: '',
};
const {
  PREFIX,
  BALANCE_PRICE,
  TOKEN,
  CLIENT_ID,
  CLIENT_SECRET,
  MAIN_SERVER_ID,
  ATHBET_NAFSEK_LOG,
  MONGOOSE,
  BALANCE_LOG,
  STOCK_CHANNEL, 
  STOCK_MESSAGE,
  CLIENTS_ROLE, 
  DONE_CHANNEL, 
  SUPERCLIENTS_ROLE, 
  MIN_MEMBERS,
  MOZAA_PRICE,
REDIRECT_URI,
  RECIPIENT_ID,
  MOZAA_ROLE, 
  TRANSACTIONS_CHANNEL,
  TAX_CHANNEL, 
  supprt,
  logs,
  AUTH_URL,
  BOT_URL,
  PROBOT_IDS, 
  OWNERS,
} = require('../../config.js');
module.exports = {
  name: 'panel',
  owners: true,
  execute(message, args, client) {
    const subCommand = args[0];

    if (subCommand === 'img') {
      const imageUrl = args[1];

      if (!imageUrl) {
        return message.reply('يرجى توفير رابط الصورة.');
      }

      bannerData.imageUrl = imageUrl;
      return message.reply('تم تحديث الصورة بنجاح !!!');
    } else {
      const embed = new EmbedBuilder()
        .setAuthor({ name: message.guild.name, iconURL: message.guild.iconURL({ dynamic: true }) })
        .setThumbnail(message.guild.iconURL({ dynamic: true }))
        .setFooter({ text: message.guild.name, iconURL: message.guild.iconURL({ dynamic: true }) })
        .setTitle('خدمة بيع أعضاء حقيقية')
        .setImage("https://cdn.discordapp.com/attachments/1322280695980097580/1342127290666188810/IMG_7598.png?ex=67dd6af1&is=67dc1971&hm=e5b42aa5196cdaca311d9605a9333a1621a3ee95a2a43f314db3834e2a27cffa&")
        .setDescription(`**لشراء أعضاء حقيقية، يرجى الضغط على الزر أدناه لفتح تذكرة. 

🚨 تنبيهات هامة :

1. لا نضمن دخول الكمية التي قد اشتريتها كاملة بسبب قيود ديسكورد.

2. لا نتحمل مسؤولية التحويل لشخص آخر.

3. يرجى التحويل في روم <#${TRANSACTIONS_CHANNEL}> لأنه لن يتم تعويضك في حالة تم التحويل في اي مكان اخر.**`)
      .setColor('#4EA5BF') // لون أسود
        .setTimestamp();

      if (bannerData.imageUrl) {
        embed.setImage(bannerData.imageUrl);
      }

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('ticket')
          .setLabel('فتح تذكرة')
          .setEmoji('🎟️') // استبدال الإيموجي
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId('server-id')
          .setLabel('ايدي الخادم')
          .setEmoji('🔍') // استبدال الإيموجي
          .setStyle(ButtonStyle.Secondary),
      );

      message.channel.send({ embeds: [embed], components: [row] });
      message.delete();
    }
  },
};
