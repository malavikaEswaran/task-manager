import mongoose from 'mongoose';

/**
 * Connects Mongoose to MongoDB using the provided connection URI.
 */
export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGO_URI is required to connect to MongoDB');
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
}
