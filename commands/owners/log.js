const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'log',
  owners: true,
  async execute(message, args, client) {
    if (!args[0]) {
      return message.reply('يرجى وضع ايدي روم');
    }

    const newLogChannelId = args[0];

    const fs = require('fs');
    const path = './config.js';
    const configContent = fs.readFileSync(path, 'utf-8');
    const updatedConfigContent = configContent.replace(
      /BALANCE_LOG: '(.*)',/,
      `BALANCE_LOG: '${newLogChannelId}',`
    );

    const updatedConfigContentWithDoneChannel = updatedConfigContent.replace(
      /DONE_CHANNEL: '(.*)',/,
      `DONE_CHANNEL: '${newLogChannelId}',`
    );

    fs.writeFileSync(path, updatedConfigContentWithDoneChannel);

    const embed = new EmbedBuilder()
      .setDescription(`تم تغيير روم الوق إلى \`${newLogChannelId}\`
يرجى الانتضار الى ان بوت يقوم بعمل ريستارت     `)

    message.channel.send({ embeds: [embed] })
      .then(() => {
        process.on('exit', () => {
          require('child_process').spawn(process.argv.shift(), process.argv, {
            cwd: process.cwd(),
            detached: true,
            stdio: 'inherit'
          });
        });
        process.exit();
      });
  },
};