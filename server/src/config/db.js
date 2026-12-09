import mongoose from 'mongoose';

let cached = globalThis.__parkeaseMongo;
if (!cached) {
  cached = globalThis.__parkeaseMongo = { conn: null, promise: null };
}

export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGO_URI is required');
  }
  if (cached.conn) {
    return cached.conn;
  }
  if (!cached.promise) {
    mongoose.set('strictQuery', true);
    cached.promise = mongoose.connect(uri).then((m) => m.connection);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
