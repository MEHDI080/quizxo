import { QuizResultService } from '../services/quizResultService';
import type { QuizResult } from '../types/quiz';

export async function saveQuizResultToMongo(result: QuizResult & { userName: string; categoryTitle?: string }): Promise<void> {
  try {
    await QuizResultService.createQuizResult({
      userName: result.userName,
      categoryId: result.categoryId,
      categoryTitle: result.categoryTitle || 'Unknown',
      score: result.score,
      total: result.total,
      percentage: Math.round((result.score / result.total) * 100),
      timeSpent: result.timeSpent || 0,
      difficulty: result.difficulty || 'medium',
      completedAt: new Date(result.completedAt || Date.now())
    });
  } catch (error) {
    console.error('Failed to save quiz result to MongoDB:', error);
    throw error;
  }
}

export async function getQuizHistoryFromMongo(userName: string): Promise<QuizResult[]> {
  try {
    const history = await QuizResultService.getUserQuizHistory(userName);
    
    return history.map(item => ({
      categoryId: item.categoryId.toString(),
      score: item.score,
      total: item.total,
      correctAnswers: [], // Not stored in MongoDB, could be added later
      wrongAnswers: [], // Not stored in MongoDB, could be added later
      timeSpent: item.timeSpent,
      difficulty: item.difficulty,
      completedAt: new Date(item.completedAt)
    }));
  } catch (error) {
    console.error('Failed to get quiz history from MongoDB:', error);
    return [];
  }
}

export async function getAllUsersHistoryFromMongo(): Promise<any[]> {
  try {
    const history = await QuizResultService.getAllUsersQuizHistory();
    
    return history.map(item => ({
      id: item._id.toString(),
      userName: item.userName,
      categoryId: item.categoryId.toString(),
      categoryTitle: item.categoryTitle,
      score: item.score,
      total: item.total,
      percentage: item.percentage,
      timeSpent: item.timeSpent,
      difficulty: item.difficulty,
      completedAt: item.completedAt.getTime()
    }));
  } catch (error) {
    console.error('Failed to get all users history from MongoDB:', error);
    return [];
  }
}
