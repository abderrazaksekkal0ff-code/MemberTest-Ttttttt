const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'mozz3',
  owners: true,
  async execute(message, args, client) {
    if (!args[0]) {
      return message.reply('يرجى وضع ايدي رول الموزعين');
    }

    const role = parseInt(args[0]);

    const fs = require('fs');
    const path = './config.js';
    const configContent = fs.readFileSync(path, 'utf-8');
    const updatedConfigContent = configContent.replace(
      /MOZZ3_ROLE_ID: \d+,/,
      `MOZZ3_ROLE_ID: ${role},`
    );
    fs.writeFileSync(path, updatedConfigContent);

    const embed = new EmbedBuilder()
      .setDescription(`تم تغيير سعر الكوينز إلى \`${role}\`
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