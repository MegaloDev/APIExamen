import mongoose from 'mongoose';

export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) throw new Error('MONGODB_URI est obligatoire');
  await mongoose.connect(uri);
  console.log('MongoDB connecté');
}
