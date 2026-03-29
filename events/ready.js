module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    // إعداد النشاطات المتنوعة
    const activities = [
      { name: 'playing games', type: 'PLAYING' },
      { name: 'helping users', type: 'LISTENING' },
      { name: 'with code', type: 'COMPETING' },
      { name: 'music', type: 'LISTENING' },
    ];

    const randomActivity = activities[Math.floor(Math.random() * activities.length)];

    client.user.setPresence({
      status: 'idle', 
      activities: [randomActivity],
    });

    console.log(`${client.user.username} is online and ${randomActivity.type.toLowerCase()} "${randomActivity.name}"!`);
  },
};
