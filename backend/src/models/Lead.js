import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
  email: { type: String, required: true },
  company: String,
  role: String,
  spendBand: String,
  createdAt: { type: Date, default: Date.now },
});

export const Lead = mongoose.model('Lead', leadSchema);