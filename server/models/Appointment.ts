import mongoose, { Document } from 'mongoose'

// Provides strong typing for Mongoose query results across the application.
export interface IAppointment extends Document {
  name: string;
  email: string;
  date: string;
  time: string;
  status: string;
}

const AppointmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Customer name is required.']
  },
  email: {
    type: String,
    required: [true, 'Email address is required.'],
    lowercase: true, // Normalize emails to lowercase for consistent lookups.
    trim: true
  },
  date: {
    type: String,
    required: [true, 'Appointment date is required.']
  },
  time: {
    type: String,
    required: [true, 'Appointment time is required.']
  },
  status: {
    type: String,
    default: 'pending',
    enum: ['pending', 'completed', 'cancelled']
  },
}, {
  timestamps: true
})

// Database-level unique constraint to prevent duplicate slots,
// complementing the application-layer race condition checks.
AppointmentSchema.index({ date: 1, time: 1 }, { unique: true })

// Singleton guard to prevent Mongoose from recompiling the model during HMR.
export const Appointment = mongoose.models.Appointment || mongoose.model<IAppointment>('Appointment', AppointmentSchema)