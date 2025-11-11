import mongoose from 'mongoose';
import { roleArray } from '../config/roles.js';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: true },
  role: { type: String, enum: roleArray, default: 'patient', index: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('User', userSchema);
