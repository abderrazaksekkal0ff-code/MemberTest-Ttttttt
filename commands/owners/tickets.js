const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'delete-tickets',
  owners: true,
  async execute(message, args, client) {
    // تحقق من أن المستخدم لديه الأذونات اللازمة
    if (!message.member.permissions.has('MANAGE_CHANNELS')) {
      return message.reply('ليس لديك إذن لحذف القنوات.');
    }

    // جلب جميع القنوات التي تبدأ بـ "ticket-" أو "closed-"
    const targetChannels = message.guild.channels.cache.filter(channel => 
      channel.name.startsWith('ticket-') || channel.name.startsWith('closed-')
    );

    if (targetChannels.size === 0) {
      return message.reply('لم يتم العثور على أي قنوات تبدأ بـ "ticket-" أو "closed-".');
    }

    // حذف كل قناة تطابق الشروط
    targetChannels.forEach(channel => {
      channel.delete()
        .then(() => console.log(`تم حذف القناة: ${channel.name}`))
        .catch(err => console.error(`فشل حذف القناة ${channel.name}:`, err));
    });

    const embed = new EmbedBuilder()
      .setDescription(`تم حذف جميع القنوات التي تبدأ بـ "ticket-" أو "closed-" بنجاح.`);

    message.channel.send({ embeds: [embed] });
  },
};
