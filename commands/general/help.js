const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  name: 'help',
  async execute(message, args, client) {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setStyle(ButtonStyle.Secondary)
        .setCustomId('1')
        .setEmoji('<:rules:1200119375177457807>')
        .setLabel('Public'),
      new ButtonBuilder()
        .setStyle(ButtonStyle.Secondary)
        .setCustomId('3')
        .setEmoji('<:rules:1200119375177457807>')
        .setLabel('Owner'),
    );

    const msg = await message.channel.send({ embeds: [], components: [row] });

    const filter = (interaction) => interaction.isButton();
    const collector = msg.createMessageComponentCollector({ filter, time: 300000000 });

    collector.on('collect', async (interaction) => {
      const userId = interaction.user.id;
      const buttonId = interaction.customId;

      let replyContent = '';
      switch (buttonId) {
        case '1':
          replyContent = `**+stock** لمعرفة ستوك الأعضاء المتواجد في المخزون
**+coins** لمعرفت رصيدك الحالي
**+boost** لاستلام هدية البوست
**+top** اعلى 6 اشخاص يمتلكون كوينز`;
          break;
        case '3':
          replyContent = `**+give [user] [amount]** لاضافة كوينز للعضو
**+take [user] [amount] لسحب كوينز من العضو
+bank [bank id] لوضع ايدي البنك الجديد
+limite [limite members] لوضع اقل عدد للأعضاء من الشراء
+clinet [role id] لوضع رول الشراء
+stock img [img link] لوضع صورة للستوك
+panel img [img link] لوضع صورة للبانل و ايضا يمكنك تركها بدون صورة
+add [serverid] [amount] لادخال اعضاء للسيرفر
+check [user] لفحص اذا الشخص موثق نفسه او لا
+send لبعث زر وثق نفسك
+refresh لعمل رفرش للستوك
+spun لارسال زر عجله حظ 
+delete-tickets اغلاق كل التذاكر
+restart لاعداه تشغيل البوت
+panel لبعث لوحة شراء أعضاء
+transfer لتحديد روم التحويل
+taxid لتحديد روم الضريبه
+leave [server id] للخروج من سيرفر البوت فيه
+log لوضع ايدي روم تمت العملية
+price لوضع سعر الأعضاء
+leaveall لاخراج البوت من جميع السيرفرات
+set name [name] لوضع اسم للبوت
+set avatar [avatar link] لتغيير صورة البوت
+mozz3 [mozz3 role id} لوضع ايدي رول الموزعين**`;
          break;
        default:
          replyContent = 'نص الرد الافتراضي إذا لم يتم التعرف على الزر';
      }
      await interaction.reply({ content: replyContent, ephemeral: true });
    });

    collector.on('end', (collected, reason) => {
      if (reason === 'time') {
        msg.edit({ components: [row] });
      }
    });
  },
};