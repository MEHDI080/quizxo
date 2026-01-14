import { Schema, model, Document } from 'mongoose';

export interface ICategory extends Document {
  title: string;
  icon: string;
  color: string;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  questionCount: number;
}

const categorySchema = new Schema<ICategory>({
  title: {
    type: String,
    required: true,
    trim: true
  },
  icon: {
    type: String,
    required: true
  },
  color: {
    type: String,
    required: true
  },
  description: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  questionCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index pour optimiser les recherches
categorySchema.index({ isActive: 1 });
categorySchema.index({ title: 1 });

export const Category = model<ICategory>('Category', categorySchema);
