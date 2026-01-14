import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  userName: string;
  email?: string;
  password: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  totalQuizzes: number;
  totalScore: number;
  averageScore: number;
}

const userSchema = new Schema<IUser>({
  userName: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 2
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 4
  },
  isActive: {
    type: Boolean,
    default: true
  },
  totalQuizzes: {
    type: Number,
    default: 0
  },
  totalScore: {
    type: Number,
    default: 0
  },
  averageScore: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index pour optimiser les recherches
userSchema.index({ userName: 1 });
userSchema.index({ isActive: 1 });

export const User = model<IUser>('User', userSchema);
