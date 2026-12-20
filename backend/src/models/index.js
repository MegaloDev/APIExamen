import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const serialize = (_doc, ret) => { ret.id = String(ret._id); delete ret._id; delete ret.__v; return ret; };
const base = { timestamps: { createdAt: 'created_at', updatedAt: false }, versionKey: false, toJSON: { virtuals: true, transform: serialize }, toObject: { virtuals: true, transform: serialize } };

export const Student = model('Student', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  enrolled_at: { type: Date, default: Date.now }
}, base));

export const Instructor = model('Instructor', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  specialty: { type: String, required: true, trim: true }
}, base));

export const Course = model('Course', new Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  duration_hours: { type: Number, required: true, min: 1 },
  instructor_id: { type: Schema.Types.ObjectId, ref: 'Instructor', required: true },
  generated_description: { type: String, default: null }
}, base));

export const Enrollment = model('Enrollment', new Schema({
  student_id: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
  course_id: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  status: { type: String, enum: ['pending', 'active', 'completed'], default: 'pending' },
  payment_status: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' }
}, base));
Enrollment.schema.index({ student_id: 1, course_id: 1 }, { unique: true });

export const User = model('User', new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false }
}, { ...base, collection: 'users' }));
