import { Schema, model, Document, Types } from 'mongoose';

export interface IQuizResult extends Document {
  userName: string;
  categoryId: Types.ObjectId;
  categoryTitle: string;
  score: number;
  total: number;
  percentage: number;
  timeSpent: number;
  difficulty: string;
  completedAt: Date;
  createdAt: Date;
}

const quizResultSchema = new Schema<IQuizResult>({
  userName: {
    type: String,
    required: true,
    trim: true
  },
  categoryId: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  categoryTitle: {
    type: String,
    required: true,
    trim: true
  },
  score: {
    type: Number,
    required: true,
    min: 0
  },
  total: {
    type: Number,
    required: true,
    min: 1
  },
  percentage: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  timeSpent: {
    type: Number,
    required: true,
    min: 0
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true
  },
  completedAt: {
    type: Date,
    required: true,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index pour optimiser les recherches
quizResultSchema.index({ userName: 1 });
quizResultSchema.index({ categoryId: 1 });
quizResultSchema.index({ completedAt: -1 });
quizResultSchema.index({ userName: 1, completedAt: -1 });

export const QuizResult = model<IQuizResult>('QuizResult', quizResultSchema);
