
const ms = require('ms');
const cooldowns = new Map();

module.exports = {
  name: 'boost',
  async execute(message, args, client) {
    const userId = message.author.id;
    const user = client.users.cache.get(userId);

    if (cooldowns.has(userId)) {
      const expirationTime = cooldowns.get(userId);
      const remainingTime = expirationTime - Date.now();

      if (remainingTime > 0) {
        const remainingTimeString = ms(remainingTime);
        return message.lineReplyNoMention(`يرجى استعمال هاذا الأمر في الأسبوع الثاني.`);
      }
    }

    const cooldownTime = ms('7d');
    const requiredRoleName = 'Server Booster';

    const member = message.guild.members.cache.get(userId);

    if (!member || !member.roles.cache.some(role => role.name === requiredRoleName)) {
      return message.lineReplyNoMention(`**انت لم تعمل بوست للسيرفر <a:rb_red:1342266961387716610> !**`);
    }

    const userData = await client.db.users.patch(user.id);

    userData.boostCount = (userData.boostCount || 0) + 1;
    const boostAmount = 0; // Change the reward to 100

    cooldowns.set(userId, Date.now() + cooldownTime);

    userData.balance += boostAmount;
    userData.lastBoostTime = new Date().toISOString();
    await userData.save();

    message.channel.send(`**تم اضافة ${boostAmount} كوينز الى حسابك بنجاح <a:rb_green:1342266911051743302> !**`);
  },
};
