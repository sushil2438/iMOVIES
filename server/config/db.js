import mongoose from 'mongoose';
import env from './env.js';

/**
 * Connects to MongoDB using Mongoose.
 * Compatible with both local MongoDB instances and MongoDB Atlas clusters.
 */
const connectDB = async () => {
  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(env.mongoUri, {
      autoIndex: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

/**
 * Executes an async database operation inside a MongoDB transaction if the
 * connected MongoDB deployment supports transactions (replica set / Atlas).
 * Falls back gracefully to running without a multi-document transaction on
 * standalone local MongoDB servers (while still relying on atomic operations).
 */
export const runWithOptionalTransaction = async (work) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (error) {
    const isStandaloneError =
      error?.code === 20 ||
      error?.codeName === 'IllegalOperation' ||
      (typeof error?.message === 'string' &&
        error.message.includes('Transaction numbers are only allowed on a replica set'));

    if (isStandaloneError) {
      return await work(null);
    }
    throw error;
  } finally {
    await session.endSession();
  }
};

export default connectDB;
