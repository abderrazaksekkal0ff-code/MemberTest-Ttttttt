const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js'); 
const usersData = require('../../src/models/Users.js');

let stockImage = "https://cdn.discordapp.com/attachments/1322280695980097580/1342121097016901767/IMG_7599.png?ex=67dd652c&is=67dc13ac&hm=ab4331c30655cd95c250f28c29c4f70b911a37dfcf4af788903e9adb5e4fd8ab&";

module.exports = {
  name: 'stock',
  async execute(message, args, client) {
    if (args[0] === 'img') {
      if (args[1]) {
        stockImage = args[1];
        const successMessage = await message.reply({ content: 'تم تحديث البيانات بنجاح.', ephemeral: true });
        setTimeout(() => successMessage.delete(), 5000);
        return;
      } else {
        return message.reply('يجب تقديم رابط الصورة.');
      }
    }

    let usersCount = await usersData.countDocuments({ accessToken: { $exists: true } });
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setStyle(ButtonStyle.Secondary)
        .setLabel('Refresh')
        .setCustomId('refresh_stock') // معرف مخصص للتفاعل

    );

    const embed = new EmbedBuilder()
     .setColor('#4EA5BF') // لون أسود
      .setImage(stockImage)
      .setTitle(`**${usersCount}**`)
      .setTimestamp();

    await message.channel.send({ embeds: [embed], components: [row] });
  },
};
