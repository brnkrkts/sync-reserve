import { Schema, model } from 'mongoose';

const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // Stored as a bcrypt hash.
  createdAt: { type: Date, default: Date.now }
});

export const User = model('User', UserSchema);