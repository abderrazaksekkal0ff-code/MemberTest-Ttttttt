module.exports = {
    name: 'taxid',
    owners: true,
    async execute(message, args, client) {
      if (!args[0]) {
        return message.reply('يرجى وضع ايدي روم الضريبه .');
      }
      const newTaxChannel = args[0];
  
      const fs = require('fs');
      const path = './src/Constants.js';
      const configContent = fs.readFileSync(path, 'utf-8');
      const updatedConfigContent = configContent.replace(
        /TAX_CHANNEL: '(.*)',/,
        `TAX_CHANNEL: '${newTaxChannel}',`
      );
      fs.writeFileSync(path, updatedConfigContent);
  
      message.channel.send(`تم تغيير ايدي روم الضريبه  الى \`${newTaxChannel}\` <a:greenbutton:1326902937036918807>`);
    },
  };