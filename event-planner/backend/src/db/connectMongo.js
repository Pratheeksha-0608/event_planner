const mongoose = require('mongoose');

/**
 * Opens the single shared MongoDB connection used by every Mongoose model.
 * The connection string comes ONLY from the MONGO_URI environment variable,
 * so credentials never appear in source code (or in the frontend).
 */
async function connectMongo(uri) {
  if (!uri) {
    throw new Error('MONGO_URI is not set. Copy .env.example to .env and fill it in.');
  }
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
  return mongoose.connection;
}

module.exports = connectMongo;
