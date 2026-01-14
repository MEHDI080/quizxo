export interface AdminUser {
  id: string;
  userName: string;
  email: string;
  password: string;
  createdAt: Date;
  lastLogin?: Date;
  isActive: boolean;
}

export interface UserManagement {
  id: string;
  userName: string;
  email: string;
  createdAt: Date;
  lastLogin?: Date;
  totalQuizzes: number;
  totalScore: number;
  averageScore: number;
  isActive: boolean;
}

export interface CategoryManagement {
  id: string;
  title: string;
  icon: string;
  color: string;
  description?: string;
  isActive: boolean;
  questionCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuestionManagement {
  id: string;
  categoryId: string;
  question: string;
  options: string[];
  correctAnswer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  type: 'multiple' | 'boolean';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalCategories: number;
  totalQuestions: number;
  totalQuizzesPlayed: number;
  averageScore: number;
}

export interface UserHistory {
  id: string;
  userName: string;
  categoryId: string;
  categoryTitle: string;
  score: number;
  total: number;
  percentage: number;
  timeSpent: number;
  difficulty: string;
  completedAt: Date;
}
