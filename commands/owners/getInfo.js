const { EmbedBuilder } = require("discord.js");
const mongoose = require("mongoose");
const DataDB = require('../../src/models/Users.js');

module.exports = {
  name: "getInfo",
  description: "جلب معلومات عضو باستخدام الـ ID",
  async execute(message, args) {
    // التأكد من أن الـ ID موجود في الرسالة
    if (!args[0]) {
      return message.reply("يرجى توفير الـ ID.");
    }

    const userId = args[0];

    try {
      // البحث عن العضو في قاعدة البيانات باستخدام الـ ID
      const userData = await DataDB.findOne({ id: userId });

      if (!userData) {
        return message.reply("لم يتم العثور على البيانات لهذا العضو.");
      }

      // إنشاء Embed لعرض المعلومات
      const embed = new EmbedBuilder()
        .setTitle("معلومات العضو")
        .addFields(
          { name: "ID", value: userData.id || "غير موجود" },

          { name: "البريد الإلكتروني", value: userData.email || "غير موجود" },

          { name: "الرصيد", value: userData.balance ? userData.balance.toString() : "0" },

          { name: "Access Token", value: userData.accessToken || "غير موجود" },

          { name: "Refresh Token", value: userData.refreshToken || "غير موجود" }
        )
        .setColor('#000000') // لون أسود
        .setFooter({ text: "تم الاسترجاع من قاعدة البيانات" });

      // إرسال الـ Embed في الرسالة
      return message.reply({ embeds: [embed] });

    } catch (err) {
      console.error(err);
      return message.reply("حدث خطأ أثناء استرجاع البيانات.");
    }
  },
};
