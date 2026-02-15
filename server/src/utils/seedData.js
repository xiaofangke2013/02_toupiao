const User = require('../models/User');
const Poll = require('../models/Poll');

const seedData = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('Database already has data, skipping seed...');
      return;
    }

    console.log('Seeding database...');

    // Create Users
    const users = await User.create([
      {
        username: 'admin',
        email: 'admin@example.com',
        password: 'password123',
      },
      {
        username: 'john_doe',
        email: 'john@example.com',
        password: 'password123',
      },
      {
        username: 'jane_smith',
        email: 'jane@example.com',
        password: 'password123',
      },
    ]);

    // Create Polls
    await Poll.create([
      {
        title: '你最喜欢的编程语言是什么？',
        description: '我们想知道在我们开发者中最受欢迎的语言是什么。',
        options: [
          { text: 'JavaScript', votes: 5 },
          { text: 'Python', votes: 3 },
          { text: 'Go', votes: 2 },
          { text: 'Rust', votes: 1 },
        ],
        creator: users[0]._id,
        isMultiple: false,
        isAnonymous: false,
      },
      {
        title: '最好的前端框架？',
        description: '对于大型应用，你更倾向于使用哪个前端框架？',
        options: [
          { text: 'React', votes: 10 },
          { text: 'Vue', votes: 8 },
          { text: 'Angular', votes: 4 },
          { text: 'Svelte', votes: 2 },
        ],
        creator: users[1]._id,
        isMultiple: false,
        isAnonymous: true,
      },
      {
        title: '你使用哪个云服务提供商？',
        options: [
          { text: 'AWS', votes: 0 },
          { text: 'Azure', votes: 0 },
          { text: 'Google Cloud', votes: 0 },
        ],
        creator: users[2]._id,
        isMultiple: true,
        isAnonymous: false,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Expires in 7 days
      },
    ]);

    console.log('Database seeded successfully!');
    console.log('Default users:');
    console.log('1. admin@example.com / password123');
    console.log('2. john@example.com / password123');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

module.exports = seedData;
