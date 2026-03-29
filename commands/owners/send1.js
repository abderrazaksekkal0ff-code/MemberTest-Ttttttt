const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  name: 'send1',
  async execute(message, args, client) {
    const embed = new EmbedBuilder()
      .setImage("https://cdn.discordapp.com/attachments/1341036344419291140/1341081641644326992/IMG_7595.png?ex=67dce8db&is=67db975b&hm=71a0c2e574aed1f12a0a4490f8ab2142a48fab3e34bb709b2d5bfc1123747b9f&")
      .setDescription(
        `**1- عملية البيع تلقائية 100% , لا تستني احد يجي يبيعلك او يساعدك.

2- قيامك بتحويل قيمه اقل من المطلوبه مسؤوليتك الشخصيه ولا يوجد تعويض.

3- قيامك بتحويل القيمه المطلوبه الي حساب خطأ مسؤوليتك الشخصيه ولا يوجد تعويض.

4- الستوك مايدخل كل الاعضاء بسبب سياسات الديسكورد , ولكن نضمن دخول 50-60%.

5- يتم تعويضك فقط اذا قمت بشراء 200 عضو وفوق.

6- شاري من قبل و تعيد تشتري لنفس سيرفر لي شريت فيه = لايوجد تعويض.**`
      )
     .setColor('#000000') // لون أسود
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('english_embed') // معرّف الزر
        .setLabel('English')
        .setStyle(ButtonStyle.Secondary) // زر اسود
    );

    await message.channel.send({
      embeds: [embed],
      components: [row],
    });
  },
};