const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'client',
  owners: true,
  async execute(message, args, client) {
    if (!args[0]) {
      return message.reply('يرجى وضع ايدي رول العميل.');
    }

    const newClientsRole = args[0];


    const fs = require('fs');
    const path = './config.js';
    const configContent = fs.readFileSync(path, 'utf-8');
      const updatedConfigContent = configContent.replace(
      /CLIENTS_ROLE: '(.*)',/,
      `CLIENTS_ROLE: '${newClientsRole}',`
    );

    fs.writeFileSync(path, updatedConfigContent);

    const embed = new EmbedBuilder()
      .setDescription(`تم تغيير رول العملاء إلى \`${newClientsRole}\`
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