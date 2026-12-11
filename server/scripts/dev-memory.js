import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';

dotenv.config();

// Provide a default dev secret if none is set for quick local demos
process.env.JWT_SECRET = process.env.JWT_SECRET || 'dev_memory_jwt_secret';
const PORT = process.env.PORT || 5000;

async function startMemoryServer() {
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();

  await connectDB(uri);
  const server = app.listen(PORT, () => {
    console.log(`Server running with in-memory MongoDB on http://localhost:${PORT}`);
  });

  async function shutdown() {
    server.close();
    await mongoose.disconnect();
    await mongod.stop();
    process.exit(0);
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startMemoryServer().catch((err) => {
  console.error('Failed to start memory dev server:', err);
  process.exit(1);
});
