const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;
    
    // Heuristic: If it's a cloud URI (like MongoDB Atlas), use it directly.
    // If it's local or missing, prefer Memory Server for this demo project to ensure it runs out-of-the-box.
    const isCloud = mongoUri && (mongoUri.includes('mongodb+srv') || mongoUri.includes('atlas'));
    
    if (!isCloud) {
        console.log('Local environment detected (no cloud URI). Attempting to start MongoDB Memory Server...');
        try {
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongod = await MongoMemoryServer.create();
            mongoUri = mongod.getUri();
            console.log(`MongoDB Memory Server started at ${mongoUri}`);
        } catch (err) {
            console.error('Failed to start MongoDB Memory Server.', err.message);
            // Fallback to local URI if Memory Server fails
            if (!mongoUri) mongoUri = 'mongodb://localhost:27017/voting-app';
        }
    } else {
        console.log('Using Cloud MongoDB URI');
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
