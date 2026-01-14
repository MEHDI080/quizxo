import { quizResultService } from '../firebase/firestoreService';

export class QuizResultService {
  static async createQuizResult(resultData: {
    userName: string;
    categoryId: string;
    categoryTitle: string;
    score: number;
    total: number;
    percentage: number;
    timeSpent: number;
    difficulty: string;
    completedAt?: Date;
  }) {
    const resultId = await quizResultService.createQuizResult({
      ...resultData,
      completedAt: resultData.completedAt || new Date()
    });
    return { id: resultId, ...resultData };
  }

  static async getUserQuizHistory(userName: string) {
    return await quizResultService.getUserQuizHistory(userName);
  }

  static async getAllUsersQuizHistory() {
    return await quizResultService.getAllUsersQuizHistory();
  }

  static async getQuizHistoryByCategory(categoryId: string) {
    return await quizResultService.getQuizHistoryByCategory(categoryId);
  }

  static async getQuizStats(userName?: string) {
    return await quizResultService.getQuizStats(userName);
  }

  static async deleteQuizResult(resultId: string) {
    // This would need to be implemented in the firestore service
    // For now, return false
    return false;
  }

  static async clearUserHistory(userName: string) {
    // This would need to be implemented in the firestore service
    // For now, return false
    return false;
  }
}
