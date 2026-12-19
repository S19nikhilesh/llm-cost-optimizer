import mongoose from 'mongoose';

export async function connectDB(uri) {
  if (!uri) {
    console.warn('MONGODB_URI not set — /api/lead will fail');
    return;
  }
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}