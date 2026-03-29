module.exports = {
    name: 'transfer',
    owners: true,
    async execute(message, args, client) {
      if (!args[0]) {
        return message.reply('يرجى وضع ايدي روم التحويلات.');
      }
      const newTransferChannel = args[0];
  
      const fs = require('fs');
      const path = './src/Constants.js';
      const configContent = fs.readFileSync(path, 'utf-8');
      const updatedConfigContent = configContent.replace(
        /TRANSACTIONS_CHANNEL: '(.*)',/,
        `TRANSACTIONS_CHANNEL: '${newTransferChannel}',`
      );
      fs.writeFileSync(path, updatedConfigContent);
  
      message.channel.send(`تم تغيير ايدي روم التحويلات الى \`${newTransferChannel}\`<a:greenbutton:1326902937036918807>`);
    },
  };