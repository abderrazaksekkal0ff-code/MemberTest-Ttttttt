const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const usersData = require('../../src/models/Users.js');

module.exports = {
  name: 'spin',
  owners: true,
  async execute(message, args, client) {
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('spinWheel')
        .setLabel('Spin the Wheel!')
        .setStyle(ButtonStyle.Primary)
    );

    const sentMessage = await message.channel.send({
      content: `**اضغط على الزر للقيام بلف العجلة والفوز برصيد عشوائي!**`,
      components: [row],
    });

    const collector = sentMessage.createMessageComponentCollector();

    collector.on('collect', async (interaction) => {
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({ content: '**لا يمكنك استخدام هذا الزر!**', ephemeral: true });
      }

      // الحصول على بيانات المستخدم
      const userData = await usersData.findOne({ id: interaction.user.id }) || new usersData({ id: interaction.user.id });

      // التحقق من رصيد المستخدم
      if (userData.balance < 50) {
        return interaction.reply({ content: '**عذرًا، تحتاج إلى 50 كوين على الأقل للقيام بلف العجلة.**', ephemeral: true });
      }

      // خصم 50 كوين من الرصيد
      userData.balance -= 50;
      await userData.save();

      // حساب مبلغ عشوائي للفوز
      const randomAmount = Math.floor(Math.random() * 91) + 10; 

      // إضافة المبلغ للفوز إلى الرصيد
      userData.balance += randomAmount; 
      await userData.save();

      // إرسال رسالة إلى قناة السجل
      const logChannel = message.guild.channels.cache.find(channel => channel.name === 'spun-logs');
      if (!logChannel) {
        return; 
      }

      logChannel.send(`**<@${interaction.user.id}> قام بلف العجلة وفاز بـ ${randomAmount} كوين!**`);

      // إرسال رسالة خاصة للمستخدم
      interaction.user.send(`لقد قمت بلف العجلة وفزت بـ ${randomAmount} كوين.`);

      // رد على التفاعل لتأكيد النجاح
      await interaction.reply({ content: `✅ **تم لف العجلة بنجاح! فزت بـ ${randomAmount} كوين.**`, ephemeral: true });

      collector.stop(); 
    });
  },
};
