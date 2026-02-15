const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db');
const User = require('./src/models/User');
const Poll = require('./src/models/Poll');
const Vote = require('./src/models/Vote');

dotenv.config();

const importData = async () => {
  try {
    // Connect to DB (using the logic in connectDB, so it will use Memory Server if needed)
    // Wait, connectDB is async and sets up the connection.
    // But if we run this as a standalone script, we need to handle the connection lifecycle.
    // And since we are using Memory Server in connectDB if configured, we need to ensure it persists for this script.
    
    // Actually, if I run `node seed.js`, it will start a NEW memory server instance, seed it, and then exit.
    // The main server process (nodemon) has its OWN memory server instance.
    // So seeding via a separate script won't help the running server if they are using different in-memory instances!
    
    // Valid point. MongoDB Memory Server is per-process unless we use a shared instance or persist to disk (which MMS doesn't do by default).
    // So `node seed.js` is useless if the main app is using an in-memory DB started by `node index.js`.
    
    // Solution:
    // 1. Add a `/api/seed` route to the server to trigger seeding.
    // 2. Or, since I'm using `mongodb-memory-server` in `index.js`, I can just add a seed function call in `index.js` on startup if the DB is empty.
    
    console.log('Seeding is only effective if running against a persistent DB or via the main app process for in-memory.');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

importData();
