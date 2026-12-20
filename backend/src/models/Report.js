import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  results: { type: Object, required: true },
  createdAt: { type: Date, default: Date.now },
});

export const Report = mongoose.model('Report', reportSchema);