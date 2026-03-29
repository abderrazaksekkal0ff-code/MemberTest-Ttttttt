const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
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
  FEEDBACK_CHANNEL_ID
} = require('../config.js');
const Users = require('../src/models/Users'); // Adjust the path based on relative location
const cooldowns = new Map();
const mCooldowns = new Map();
const m2Cooldowns = new Map();

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    if (interaction.isButton()) {
      if (interaction.customId === 'buy-balance') {
        if (cooldowns.has(interaction.user.id)) {
          const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
              .setCustomId('cancel-buy')
              .setStyle(ButtonStyle.Danger)
              .setLabel('إلغاء عملية الشراء')
          );
      
          return interaction.reply({
            content: '❌ **حدث خطأ! لديك عملية شراء قيد التنفيذ بالفعل. يرجى الانتظار حتى تنتهي العملية الحالية.**',
            components: [row],
            ephemeral: true,
          });
        }
      
        // تحقق إذا كان المستخدم في فترة باردة
        if (m2Cooldowns.has(interaction.user.id)) {
          return interaction.reply({
            content: '⏳ **يرجى الانتظار حتى تنتهي العملية السابقة قبل البدء بعملية شراء جديدة.**',
            ephemeral: true,
          });
        }
      
        // عرض نافذة المدخلات لشراء الرصيد
        const modal = new ModalBuilder()
          .setCustomId('balance-modal')
          .setTitle('شراء رصيد');
      
        // مدخل الكمية
        const amount = new TextInputBuilder()
          .setCustomId('amount')
          .setMinLength(1)
          .setMaxLength(5) // تأكد من أن المدخلات تكون ضمن نطاق معقول
          .setPlaceholder('مثال: 50')
          .setStyle(TextInputStyle.Short)
          .setLabel('الكمية');
      
        // إضافة المدخلات إلى النموذج
        const row = new ActionRowBuilder().addComponents(amount);
        modal.addComponents(row);
      
        // عرض النافذة للمستخدم
        return interaction.showModal(modal);
      }

      if (interaction.customId === 'cancel-buy' && cooldowns.has(interaction.user.id)) {
        await cooldowns.delete(interaction.user.id);

        interaction.reply({
          content: ' **تمت بنجاح! و هذه العملية حذفت من الداتا ، اي يمكنك الشراء من جديد**',
          ephemeral: true
        });
      }

      if (interaction.customId === 'withdraw-m-balance' && !mCooldowns.has(interaction.user.id)) {
        if (cooldowns.has(interaction.user.id)) {
          const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
            .setCustomId('cancel-buy')
            .setStyle(ButtonStyle.Danger)
            .setLabel('إنهاء عملية الشراء'));

          interaction.reply({
            content: ' **حدث خطأ ما ، لقد وجدت انك تمتلك عملية شراء بالفعل الرجاء قم بإلغائها لشراء من جديد**',
            components: [row],
            ephemeral: true,
          });
        } else {
          if (m2Cooldowns.has(interaction.user.id)) return interaction.reply({
            content: ' **يرجى الإنتضار الى ان تنتهي هذه العملية**',
            ephemeral: true
          });

          const modal = new ModalBuilder()
            .setCustomId('members-modal')
            .setTitle('شراء أعضاء');

          const id = new TextInputBuilder()
            .setCustomId('id')
            .setMinLength(1)
            .setPlaceholder('مثال: 1332811763460341872')
            .setStyle(TextInputStyle.Short)
            .setLabel('معرف الخادم (Server ID)');

          const amount = new TextInputBuilder()
            .setCustomId('amount')
            .setMinLength(1)
            .setPlaceholder('مثال: 50')
            .setStyle(TextInputStyle.Short)
            .setLabel('الكمية');

          const row = new ActionRowBuilder().addComponents(amount);
          const row1 = new ActionRowBuilder().addComponents(id);

          modal.addComponents(row, row1);
          interaction.showModal(modal);
        }

      }
      if (interaction.customId === 'cancel-m' && mCooldowns.get(interaction.user.id)?.messageId === interaction.message.id) {
        await mCooldowns.delete(interaction.user.id);

        interaction.reply({
          content: ' **تم خذف هذه العملية من داتا بيس نهائيا!**',
          ephemeral: true
        });
      }
const blacklist = ["SERVER_ID_1", "SERVER_ID_2", "SERVER_ID_3"]; // قائمة معرفات الخوادم المحظورة

async function ensureMemberAdded(guild, userId, accessToken) {
  try {
    await guild.members.add(userId, { accessToken });
    return true; // نجاح
  } catch (error) {
    return false; // فشل
  }
}

if (
  interaction.customId.startsWith("join") &&
  mCooldowns.get(interaction.user.id)?.messageId === interaction.message.id
) {
  const members = mCooldowns.get(interaction.user.id).members;
  let halfwayAlerted = false; // تعريف المتغير هنا

  if (m2Cooldowns.has(interaction.user.id)) {
    return interaction.reply({
      content: "✖️ **تم استخدام هذا الزر من قبل. يرجى الانتظار قبل المحاولة مرة أخرى.**",
      ephemeral: true,
    });
  }

  mCooldowns.delete(interaction.user.id);

  let done = 0, failed = 0;
  const successfulMembers = [];
  const failedMembers = [];
  const totalMembers = members.length;
  const startTime = Date.now();

  try {
    const userData = await client.db.users.patch(interaction.user.id);
    const [, ID] = interaction.customId.split("-");
    const guild = client.guilds.cache.get(ID);

    // تحقق من القائمة السوداء
    if (blacklist.includes(ID)) {
      return interaction.reply({
        content: "✖️ **هذا الخادم محظور ولا يمكن الانضمام إليه.**",
        ephemeral: true,
      });
    }

    // تحقق من وجود البوت في الخادم
    if (!guild) {
      return interaction.reply({
        content: "✖️ **يجب إدخال البوت إلى هذا الخادم!**",
        ephemeral: true,
      });
    }

    // رسالة بدء التحميل
    const msg = await interaction.reply({
      content: "⏳ **جاري إدخال الأعضاء...**\n▫️▫️▫️▫️▫️▫️▫️▫️▫️▫️ 0%",
      ephemeral: true,
    });

    // خصم الرصيد
    const deductedAmount = totalMembers;
    userData.balance -= deductedAmount;
    await userData.save();
    await m2Cooldowns.set(interaction.user.id);

    for (const [index, member] of members.entries()) {
      const userId = member.id;
      const accessToken = member.accessToken;

      const success = await ensureMemberAdded(guild, userId, accessToken);
      if (success) {
        done++;
        successfulMembers.push(userId);
      } else {
        failed++;
        failedMembers.push(userId);
      }

      // تحديث التقدم كل 10 أعضاء
      if ((index + 1) % 10 === 0 || index === totalMembers - 1) {
        const percentage = Math.floor(((index + 1) / totalMembers) * 100);
        const progressBar = "█".repeat(Math.floor(percentage / 10)) + "▫️".repeat(10 - Math.floor(percentage / 10));
        const elapsedTime = ((Date.now() - startTime) / 1000).toFixed(2);
        const timeRemaining = ((elapsedTime / (index + 1)) * (totalMembers - (index + 1))).toFixed(2);

        await msg.edit(`⏳ **جاري الإدخال:**\n${progressBar} ${percentage}%\n✔️: ${done} | ✖️: ${failed}\n⏰ الوقت المتبقي المتوقع: ${timeRemaining} ثانية`);

        // تنبيه إذا تجاوز الإدخال نسبة معينة (مثل 50%)
        if (done / totalMembers > 0.5 && !halfwayAlerted) {
          halfwayAlerted = true;
          interaction.followUp({
            content: "🎉 **تم إدخال أكثر من 50% من الأعضاء بنجاح!**",
            ephemeral: true,
          });
        }
      }
    }

    m2Cooldowns.delete(interaction.user.id);

    // احسب مدة الإدخال
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    // الرسالة النهائية بعد انتهاء الإدخال
    const summaryMessage = done > 0
      ? `✔️ **تم بنجاح! إدخال ${done} عضو. فشل إدخال ${failed} عضو.**\n⏰ استغرق: ${duration} ثانية`
      : "✖️ **فشل الإدخال بالكامل!**";

    await msg.edit(summaryMessage);

    // إرسال ملخص نهائي للمستخدم
    const resultMessage = done > 0
      ? `**
        تم إدخال ${done} عضو بنجاح.\n
        فشل إدخال ${failed} عضو.\n
        ⏰ مدة العملية: ${duration} ثانية
      **\n🔹 **الأعضاء الناجحون:** ${successfulMembers.join(", ")}\n🔹 **الأعضاء الفاشلون:** ${failedMembers.join(", ")}`
      : "⚠️ **فشل إدخال جميع الأعضاء. حاول لاحقاً.**";

    interaction.user.send(resultMessage);

    // سجل النتيجة في قناة التسجيل
    const doneChannel = client.channels.cache.get(logs);
    if (doneChannel && done > 0) {
      const embed = new EmbedBuilder()
        .setColor("Yellow")
        .setDescription(
          `**تم شراء \`${done}\` عضو بواسطة: ${interaction.user}**\n` +
          (failed > 0 ? `⚠️ **فشل إدخال ${failed} عضو**` : "") +
          `\n⏰ **استغرق العملية: ${duration} ثانية**`
        )
        .setTimestamp();

      doneChannel.send({ embeds: [embed] });
    }
    const useData = await client.db.users.patch(interaction.user.id);
      useData.balance += failed
      await useData.save();
  } catch (error) {
    console.error("Error during the join process:", error);
    interaction.followUp({
      content: "⚠️ **حدث خطأ غير متوقع أثناء الإدخال. حاول مرة أخرى لاحقًا.**",
      ephemeral: true,
    });
  }
}
}   
 if (interaction.customId === 'english_embed') {
      const englishEmbed = new EmbedBuilder()
        .setImage("https://cdn.discordapp.com/attachments/1341036344419291140/1341081641644326992/IMG_7595.png?ex=67dce8db&is=67db975b&hm=71a0c2e574aed1f12a0a4490f8ab2142a48fab3e34bb709b2d5bfc1123747b9f&")
        .setDescription(
          `**1- The sale process is 100% automatic, no need to wait for anyone to assist.

2- Sending an amount less than required is your responsibility, and no compensation will be provided.

3- Sending the required amount to the wrong account is your responsibility, and no compensation will be provided.

4- Due to Discord policies, not all members may join, but we guarantee 50-60% entry.

5- Compensation is only provided if you purchase 200 members or more.

6- Re-purchasing for the same server = no compensation.**`
        )
        .setColor('#4EA5BF') // لون أسود
        .setTimestamp();

      await interaction.reply({
        embeds: [englishEmbed],
        ephemeral: true, // مرئي فقط للشخص الذي ضغط على الزر
      });
    }
  if (interaction.customId === 'refresh_stock') { // تحقق من معرف الزر
      const usersCount = await Users.countDocuments({ accessToken: { $exists: true } });
      const updatedEmbed = new EmbedBuilder()
        .setColor('#4EA5BF') // لون أسود
        .setImage('https://cdn.discordapp.com/attachments/1322280695980097580/1342121097016901767/IMG_7599.png?ex=67dd652c&is=67dc13ac&hm=ab4331c30655cd95c250f28c29c4f70b911a37dfcf4af788903e9adb5e4fd8ab&')
        .setTitle(`**${usersCount}**`)
        .setTimestamp();

      await interaction.update({ embeds: [updatedEmbed] });
    }
 if (interaction.isModalSubmit()) {
  if (interaction.customId === "balance-modal") {
    let ended = false;

    const amount = +interaction.fields.getTextInputValue("amount");

    if (!amount.isNumber())
      return interaction.reply({
        content: "✖️ **هذا العدد غير صحيح!**",
        ephemeral: true,
      });

    const price = Math.floor(
      amount *
        (interaction.member.roles.cache.has(MOZAA_ROLE)
          ? MOZAA_PRICE
          : BALANCE_PRICE)
    );
    const fullPrice = price === 1 ? 1 : Math.ceil(price / 0.95);

    const channel = client.channels.cache.get(TRANSACTIONS_CHANNEL);
    const embed = new EmbedBuilder()
      .setColor("Yellow")
      .setTitle("الرجاء التحويل لإكمال عملية الشراء")
      .setDescription(
        `\`\`\`#credit ${RECIPIENT_ID} ${fullPrice}\`\`\`\n**لديك 5 دقائق فقط لإكمال عملية التحويل\nالتحويل يكون في روم ${channel}**`
      )
      .setTimestamp();

    const mention = await channel.send(`${interaction.user}`);
    setTimeout(() => mention.delete(), 2000);

    const msg = await interaction.reply({
      embeds: [embed],
      ephemeral: true,
    });

    await cooldowns.set(interaction.user.id, {
      messageId: msg.id,
    });

    const filter = (message) =>
      PROBOT_IDS.includes(message.author.id) &&
      message.content.includes(`${price}`) &
        message.content.includes(`${RECIPIENT_ID}`) &&
      message.content.includes(`${interaction.user.username}`);
    const pay = await channel.createMessageCollector({
      filter,
      max: 1,
      time: 3e5,
    });

    pay.once("collect", async (message) => {
      if (cooldowns.get(interaction.user.id)?.messageId !== msg.id) return;

      ended = true;
      const userData = await client.db.users.patch(interaction.user.id);

      userData.balance += amount;
      await userData.save();

      let embed = new EmbedBuilder()
        .setColor("Yellow")
        .setTitle("تم إكمال عملية الشراء بنجاح !")
        .setTimestamp();

      msg.edit({
        embeds: [embed],
      });

      embed = new EmbedBuilder()
        .setTitle("تم شراء الرصيد بنجاح !")
        .setDescription(
          `**تم شراء \`${amount}\` رصيد بنجاح , رصيدك الحالي هو : \`${userData.balance}\`**`
        )
        .setTimestamp();
      content: `${interaction.user.send({ embeds: [embed] })}`;
      embed = new EmbedBuilder()
        .setDescription(`** <#${FEEDBACK_CHANNEL_ID}> لا تنسي تقيمنا من فضلك**`)
        .setTimestamp();
      content: `${interaction.user.send({ embeds: [embed] })}`;

      const clientsRole = message.guild.roles.cache.get(CLIENTS_ROLE);
      const superClientsRole =
        message.guild.roles.cache.get(SUPERCLIENTS_ROLE);
      const logChannel = client.channels.cache.get(BALANCE_LOG);

      if (clientsRole && amount < 500) {
        interaction.member.roles.add(clientsRole);
      }
      if (superClientsRole && amount >= 500) {
        interaction.member.roles.add(superClientsRole);
      }
      if (logChannel) {
        const embed = new EmbedBuilder()
          .setColor("Yellow")
          .setDescription(
            `**تم شراء \`${amount}\` رصيد بواسطة : ${interaction.user}**`
          )
          .setTimestamp();

        logChannel.send({
          embeds: [embed],
        });
      }
    });

    pay.once("end", () => {
      if (cooldowns.get(interaction.user.id)?.messageId !== msg.id) return;

      cooldowns.delete(interaction.user.id);

      if (!ended) {
        const embed = new EmbedBuilder()
          .setColor("Yellow")
          .setTitle("لقد انتهى وقت التحويل !")
          .setTimestamp();

        msg.edit({
          embeds: [embed],
        });
      }
    });
  }
}
if (interaction.isButton() && interaction.customId === 'show-server-modal') {
  const modal = new ModalBuilder()
    .setCustomId('server-id-modal')
    .setTitle('إدخال معرف الخادم');

  const serverIdInput = new TextInputBuilder()
    .setCustomId('server-id')
    .setLabel('أدخل معرف الخادم:')
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

  const row = new ActionRowBuilder().addComponents(serverIdInput);
  modal.addComponents(row);

  await interaction.showModal(modal);
}

if (interaction.customId === 'server-id-modal') {
  const users = await client.db.users.Schema.find({
    accessToken: {
      $exists: true
    }
  });

  const guildID = interaction.fields.getTextInputValue('server-id'); // الحصول على معرف الخادم
  const guild = client.guilds.cache.get(guildID);

  if (!guild) return interaction.reply({
    content: '✖️ **لم يتم العثور على الخادم. تأكد من إدخال المعرف بشكل صحيح!**',
    ephemeral: true
  });

  await interaction.deferReply({ ephemeral: true });
  await guild.members.fetch(); // تحميل الأعضاء في الخادم

  const filteredUsers = users.filter(user => !guild.members.cache.has(user.id)); // الأعضاء الذين ليسوا في الخادم
  const availableUsers = filteredUsers.length; // عدد الأعضاء الذين يمكن إضافتهم

  if (availableUsers === 0) return interaction.editReply({
    content: '✖️ **لا يوجد أعضاء يمكن إضافتهم إلى هذا الخادم!**',
  });

  // الحصول على رصيد المستخدم
  const userData = await client.db.users.patch(interaction.user.id);
  const balance = userData.balance; // رصيد المستخدم

  // حساب العدد الذي يمكن إدخاله بناءً على الرصيد
  const canAddUsers = Math.min(availableUsers, balance); // الأعضاء الذين يمكن إدخالهم بناءً على الرصيد المتاح
  const unableToAdd = availableUsers - canAddUsers; // عدد الأعضاء الذين لا يمكن إدخالهم بسبب قلة الرصيد

  // إعداد الرسالة المحسنة باستخدام Embed
  const embed = new EmbedBuilder()
    .setColor('#FF6F61') // استخدام اللون الذهبي لتمييز الرسالة
    .setTitle(`🎯 **تم فحص الخادم بنجاح!**`)
    .setDescription(`
      ✅ **تم العثور على ${availableUsers} عضو غير موجودين في الخادم**.
      
      🌐 **الخادم المستهدف**: **${guild.name}**
      
      💰 **رصيدك الحالي**: **${balance} 💎**
      
      📊 **تفاصيل عملية الإضافة**:

      - **عدد الأعضاء القابلة للإضافة**: **${canAddUsers} عضو(s)**

      - **عدد الأعضاء الذين لا يمكن إضافتهم بسبب قلة الرصيد**: **${unableToAdd} عضو(s)**

      🔔 **ملحوظة هامة**:
      
      - إذا كان عدد الأعضاء الذين ترغب في إضافتهم أكبر من رصيدك، فسيتم إضافة الأعضاء المتاحين فقط حسب الرصيد المتوفر.
    `)
    .setThumbnail(guild.iconURL()) // إضافة صورة الخادم
    .setFooter({ text: `تم فحص الخادم بواسطة ${interaction.user.username}`, iconURL: interaction.user.displayAvatarURL() })
    .setTimestamp();

  // إرسال الرسالة مع Embed
  await interaction.editReply({
    content: '✅ **تم فحص الخادم بنجاح!**',
    embeds: [embed],
  });
}


if (interaction.customId === 'members-modal') {
  const users = await client.db.users.Schema.find({
    accessToken: {
      $exists: true
    }
  });

  const amount = interaction.fields.getTextInputValue('amount').toLowerCase() === 'all' ? users.length : +interaction.fields.getTextInputValue('amount');
  const guildID = interaction.fields.getTextInputValue('id');
  const guild = client.guilds.cache.get(guildID);

  if (isNaN(amount)) return interaction.reply({
    content: '✖️ **هذا العدد غير صحيح!**',
    ephemeral: true
  });

  const userData = await client.db.users.patch(interaction.user.id);

  if (amount > users.length) return interaction.reply({
    content: `✖️ **هذا العدد غير متوفر! المتوفر الان ${users.length}**`,
    ephemeral: true
  });

  if (!guild) return interaction.reply({
    content: '✖️ **يجب أولا إدخال البوت إلى هذا الخادم!**',
    ephemeral: true
  });

  if (amount < MIN_MEMBERS) return interaction.reply({
    content: `✖️ **عذراً، ولكن أقل عدد للشراء هو ${MIN_MEMBERS} عضو!**`,
    ephemeral: true
  });

  await interaction.deferReply({
    ephemeral: true
  });
  await guild.members.fetch();

  const filteredUsers = users.filter((user) => !guild.members.cache.get(user.id));
  
  if (filteredUsers.length < amount) return interaction.editReply({
    content: `✖️ **لا يوجد عدد كافٍ من الأعضاء لإضافتهم. المتاح الآن هو ${filteredUsers.length}.**`
  });

  const membersToAdd = filteredUsers.slice(0, amount); // تحديد العدد المطلوب فقط

  if (amount > userData.balance) return interaction.editReply({
    content: '✖️ **ليس لديك رصيد كافي!**',
  });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`join-${guild.id}-${amount}`)
      .setStyle(ButtonStyle.Success)
      .setLabel('إدخال الأعضاء'),
    new ButtonBuilder()
      .setCustomId('cancel-m')
      .setStyle(ButtonStyle.Danger)
      .setLabel('إلغاء')
  );

  const msg = await interaction.editReply({
    content: `${guild.name}\n\n**تم إيجاد ${filteredUsers.length} عضو غير موجودين في الخادم**.\nهل أنت متأكد أنك تريد إدخال ${amount} عضو؟`,
    components: [row]
  });

  mCooldowns.set(interaction.user.id, {
    messageId: msg.id,
    members: membersToAdd // تخزين الأعضاء المحددين فقط
  });

  setTimeout(() => {
    mCooldowns.delete(interaction.user.id);
  }, 3e5);
}
  },
};