export interface Category {
  id: string;
  title: string;
  icon: string;
  color: string;
  description?: string;
};

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  type: 'multiple' | 'boolean';
}

export interface QuizResult {
  id?: string;
  userName?: string;
  categoryTitle?: string;
  categoryId: string;
  score: number;
  total: number;
  correctAnswers: string[];
  wrongAnswers: string[];
  timeSpent?: number;
  difficulty?: string;
  finishedAt?: number | Date;
  completedAt?: Date | number | string;
}
