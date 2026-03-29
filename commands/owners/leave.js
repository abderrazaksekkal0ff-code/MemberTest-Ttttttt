module.exports = {
  name: 'leave',
  owners: true,
  async execute(message, args, client) {
    if (!args[0]) {
      return message.reply('Please provide a server ID to leave.');
    }

    const serverId = args[0];
    const guild = client.guilds.cache.get(serverId);

    if (!guild) {
      return message.reply('I am not in the specified server.');
    }

    await guild.leave();
    message.channel.send(`Lefted: \`${guild.name}\` (${guild.id})`);
  },
};