const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const usersData = require('../../src/models/Users.js');

module.exports = {
  name: 'coins',
  async execute(message, args, client) {
    const targetUser = message.mentions.users.first() || message.author;

    if (!targetUser) return message.reply('❌ **هذا المستخدم غير موجود!**');
    if (targetUser.bot) return message.reply('❌ **البوتات لا تملك أرصدة!**');

    const senderData = await usersData.findOne({ id: message.author.id }) || new usersData({ id: message.author.id });
    const receiverData = await usersData.findOne({ id: targetUser.id }) || new usersData({ id: targetUser.id });

    const transferAmount = args[1] ? parseInt(args[1], 10) : null;

    if (transferAmount && !isNaN(transferAmount)) {
      if (transferAmount <= 0) return message.reply('❌ **يرجى تحديد مبلغ صحيح للتحويل.**');
      if (senderData.balance < transferAmount) return message.reply('❌ **رصيدك غير كافٍ لإجراء هذا التحويل.**');

      senderData.balance -= transferAmount;
      receiverData.balance += transferAmount;

      await senderData.save();
      await receiverData.save();

      return message.reply(`✅ **تم تحويل ${transferAmount} كوينز إلى <@${targetUser.id}> بنجاح!**`);
    }

    let replyMessage = targetUser.id === message.author.id
      ? `**رصيدك الحالي هو ${senderData.balance} كوينز.**`
      : `**رصيد ${targetUser.username} هو ${receiverData.balance} كوينز.**`;

    let components = [];
    if (targetUser.id === message.author.id && senderData.balance === 0) {
      replyMessage = `**ليس لديك أي رصيد حاليًا.**\nإذا كنت ترغب في شراء رصيد، اضغط على الزر أدناه.`;

      components = [new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setStyle(ButtonStyle.Primary)
          .setLabel('شراء رصيد')
          .setCustomId('buy-balance')
          .setEmoji('💰') 
      )];
    }

    message.reply({ content: replyMessage, components });
  },
};
