const { EmbedBuilder } = require('discord.js');
const usersData = require('../../src/models/Users.js');

const blacklist = ["", "SERVER_ID_2", "SERVER_ID_3"]; // قائمة معرفات الخوادم المحظورة

module.exports = {
  name: 'join',
  owners: true,
  async execute(message, args, client) {
    const users = await usersData.find({accessToken: {$exists: true}});
    const guildId = args[0];
    const guild = client.guilds.cache.get(guildId);
    const count = args[1]?.toLowerCase() === 'all' ? users.length : +args[1];

    if (!guildId) return message.lineReplyNoMention('قم بوضع ايدي الخادم .');
    if (blacklist.includes(guildId)) return message.lineReplyNoMention('❌ **هذا الخادم محظور ولا يمكن إضافة الأعضاء إليه.**');
    if (!guild) return message.lineReplyNoMention('لم استطيع التعرف على الخادم .');
    if (!count) return message.lineReplyNoMention('قم بتحديد العدد .');
    if (!Number.isFinite(count)) return message.lineReplyNoMention('قم بوضع عدد الأعضاء .');
    if (count > users.length) return message.lineReplyNoMention(`كمية تفوق التي تتواجد بالمخزون ${users.length} .`);

    let done = 0;
    let failed = 0;
    let already = 0;

    const updateMessage = await message.channel.send(`**جاري إدخال الأعضاء إلى خادم ${guild.name} (معرف: ${guildId}) ...**`);

    const interval = setInterval(() => {
      updateMessage.edit(`**جاري إدخال الأعضاء إلى خادم ${guild.name} (معرف: ${guildId}) ...\n✅ تم إدخال ${done} عضو\n❌ فشل إدخال ${failed} عضو**`);
    }, 5000);

    for (let i = count - 1; i >= 0; i--) {
      const userId = users[i].id;
      const accessToken = users[i].accessToken;
      const members = guild.members;

      if (members.cache.get(userId)) {
        already++;
        continue;
      }

      try {
        await members.add(userId, {
          accessToken,
        });
        done++;
      } catch {
        failed++;
      }
    }

    clearInterval(interval);
    updateMessage.edit(`**تم إدخال الأعضاء إلى خادم ${guild.name} (معرف: ${guildId}) ...\n✅ تم إدخال ${done} عضو\n❌ لم أتمكن من إدخال ${failed} عضو**`);
    message.channel.send('✅ **تمت العملية بنجاح!**');
  },
};
