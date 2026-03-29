const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  name: 'restart',
  owners: true, 
  description: 'إعادة تشغيل البوت',
  async execute(message, args, client) {
    const embed = new EmbedBuilder()
      .setTitle('إعادة تشغيل البوت')
      .setDescription('🔄 **هل تريد بالتأكيد إعادة تشغيل البوت؟ اضغط على الزر أدناه للتأكيد.**')
      .setColor("FFFF00")
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('confirm-restart')
        .setLabel('تأكيد إعادة التشغيل')
        .setStyle(ButtonStyle.Danger)
    );

    const sentMessage = await message.channel.send({ embeds: [embed], components: [row] });

    const filter = (interaction) => interaction.customId === 'confirm-restart' && interaction.user.id === message.author.id;
    const collector = sentMessage.createMessageComponentCollector({ filter, time: 30000 });

    collector.on('collect', async (interaction) => {
      await interaction.update({ components: [] });

      const restartEmbed = new EmbedBuilder()
        .setTitle('إعادة التشغيل')
        .setDescription('🔄 **البوت يتم إعادة تشغيله الآن...**')
        .setColor("00ff00")
        .setTimestamp();

      await message.channel.send({ embeds: [restartEmbed] });



      process.exit(0); 
    });

    collector.on('end', (collected) => {
      if (collected.size === 0) {

        sentMessage.edit({ content: '❌ **لم يتم التأكيد، تم إلغاء إعادة التشغيل.**', components: [] });
      }
    });
  },
};
