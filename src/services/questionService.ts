import { questionService } from '../firebase/firestoreService';

export class QuestionService {
  static async createQuestion(questionData: {
    categoryId: string;
    question: string;
    options: string[];
    correctAnswer: string;
    difficulty?: 'easy' | 'medium' | 'hard';
    type?: 'multiple' | 'boolean';
  }) {
    const questionId = await questionService.createQuestion({
      ...questionData,
      difficulty: questionData.difficulty || 'medium',
      type: questionData.type || 'multiple',
      isActive: true
    });
    return { id: questionId, ...questionData };
  }

  static async getAllQuestions() {
    return await questionService.getAllQuestions();
  }

  static async getQuestionsByCategory(categoryId: string) {
    return await questionService.getQuestionsByCategory(categoryId);
  }

  static async getQuestionById(questionId: string) {
    return await questionService.getQuestionById(questionId);
  }

  static async updateQuestion(questionId: string, updateData: any) {
    return await questionService.updateQuestion(questionId, updateData);
  }

  static async deleteQuestion(questionId: string) {
    return await questionService.deleteQuestion(questionId);
  }

  static async getQuestionsForQuiz(categoryId: string, limit: number = 5) {
    return await questionService.getQuestionsForQuiz(categoryId, limit);
  }
}
