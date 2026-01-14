import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AdminUser, UserManagement, CategoryManagement, QuestionManagement, AdminStats, UserHistory } from '../types/admin';
import { getHistory } from './historyStorage';

const ADMIN_KEY = 'quizxo_admin_credentials';
const USERS_KEY = 'quizxo_admin_users';
const CATEGORIES_KEY = 'quizxo_admin_categories';
const QUESTIONS_KEY = 'quizxo_admin_questions';

// Admin credentials
export async function getAdminCredentials(): Promise<{ userName: string; password: string } | null> {
  try {
    const stored = await AsyncStorage.getItem(ADMIN_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    
    // Default admin credentials
    const defaultAdmin = { userName: 'admin', password: 'admin123' };
    await AsyncStorage.setItem(ADMIN_KEY, JSON.stringify(defaultAdmin));
    return defaultAdmin;
  } catch {
    return null;
  }
}

export async function updateAdminCredentials(userName: string, password: string): Promise<void> {
  try {
    await AsyncStorage.setItem(ADMIN_KEY, JSON.stringify({ userName, password }));
  } catch (error) {
    console.error('Failed to update admin credentials:', error);
  }
}

// User Management
export async function getAllUsers(): Promise<UserManagement[]> {
  try {
    const users = await AsyncStorage.getItem(USERS_KEY);
    if (!users) return [];

    const parsedUsers = JSON.parse(users) as AdminUser[];
    
    // Calculate stats for each user
    const userHistories = await getHistory();
    
    return parsedUsers.map(user => {
      const userHistory = userHistories.filter(h => (h as any).userName === user.userName);
      const totalQuizzes = userHistory.length;
      const totalScore = userHistory.reduce((sum, h) => sum + h.score, 0);
      const totalQuestions = userHistory.reduce((sum, h) => sum + h.total, 0);
      const averageScore = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;

      return {
        id: user.id,
        userName: user.userName,
        email: user.email,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
        totalQuizzes,
        totalScore,
        averageScore,
        isActive: user.isActive
      };
    });
  } catch {
    return [];
  }
}

export async function addUser(user: Omit<AdminUser, 'id' | 'createdAt'>): Promise<void> {
  try {
    const users = await AsyncStorage.getItem(USERS_KEY);
    const parsedUsers = users ? JSON.parse(users) as AdminUser[] : [];
    
    const newUser: AdminUser = {
      ...user,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date()
    };
    
    parsedUsers.push(newUser);
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(parsedUsers));
  } catch (error) {
    console.error('Failed to add user:', error);
  }
}

export async function updateUser(userId: string, updates: Partial<AdminUser>): Promise<void> {
  try {
    const users = await AsyncStorage.getItem(USERS_KEY);
    const parsedUsers = users ? JSON.parse(users) as AdminUser[] : [];
    
    const index = parsedUsers.findIndex(u => u.id === userId);
    if (index !== -1) {
      parsedUsers[index] = { ...parsedUsers[index], ...updates };
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(parsedUsers));
    }
  } catch (error) {
    console.error('Failed to update user:', error);
  }
}

export async function deleteUser(userId: string): Promise<void> {
  try {
    const users = await AsyncStorage.getItem(USERS_KEY);
    const parsedUsers = users ? JSON.parse(users) as AdminUser[] : [];
    
    const filteredUsers = parsedUsers.filter(u => u.id !== userId);
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(filteredUsers));
  } catch (error) {
    console.error('Failed to delete user:', error);
  }
}

// Category Management
export async function getAllCategories(): Promise<CategoryManagement[]> {
  try {
    const categories = await AsyncStorage.getItem(CATEGORIES_KEY);
    return categories ? JSON.parse(categories) as CategoryManagement[] : [];
  } catch {
    return [];
  }
}

export async function addCategory(category: Omit<CategoryManagement, 'id' | 'createdAt' | 'updatedAt' | 'questionCount'>): Promise<void> {
  try {
    const categories = await AsyncStorage.getItem(CATEGORIES_KEY);
    const parsedCategories = categories ? JSON.parse(categories) as CategoryManagement[] : [];
    
    const newCategory: CategoryManagement = {
      ...category,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
      updatedAt: new Date(),
      questionCount: 0
    };
    
    parsedCategories.push(newCategory);
    await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(parsedCategories));
  } catch (error) {
    console.error('Failed to add category:', error);
  }
}

export async function updateCategory(categoryId: string, updates: Partial<CategoryManagement>): Promise<void> {
  try {
    const categories = await AsyncStorage.getItem(CATEGORIES_KEY);
    const parsedCategories = categories ? JSON.parse(categories) as CategoryManagement[] : [];
    
    const index = parsedCategories.findIndex(c => c.id === categoryId);
    if (index !== -1) {
      parsedCategories[index] = { 
        ...parsedCategories[index], 
        ...updates, 
        updatedAt: new Date() 
      };
      await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(parsedCategories));
    }
  } catch (error) {
    console.error('Failed to update category:', error);
  }
}

export async function deleteCategory(categoryId: string): Promise<void> {
  try {
    const categories = await AsyncStorage.getItem(CATEGORIES_KEY);
    const parsedCategories = categories ? JSON.parse(categories) as CategoryManagement[] : [];
    
    const filteredCategories = parsedCategories.filter(c => c.id !== categoryId);
    await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(filteredCategories));
    
    // Also delete all questions in this category
    const questions = await AsyncStorage.getItem(QUESTIONS_KEY);
    const parsedQuestions = questions ? JSON.parse(questions) as QuestionManagement[] : [];
    const filteredQuestions = parsedQuestions.filter(q => q.categoryId !== categoryId);
    await AsyncStorage.setItem(QUESTIONS_KEY, JSON.stringify(filteredQuestions));
  } catch (error) {
    console.error('Failed to delete category:', error);
  }
}

// Question Management
export async function getAllQuestions(): Promise<QuestionManagement[]> {
  try {
    const questions = await AsyncStorage.getItem(QUESTIONS_KEY);
    return questions ? JSON.parse(questions) as QuestionManagement[] : [];
  } catch {
    return [];
  }
}

export async function getQuestionsByCategory(categoryId: string): Promise<QuestionManagement[]> {
  try {
    const questions = await getAllQuestions();
    return questions.filter(q => q.categoryId === categoryId);
  } catch {
    return [];
  }
}

export async function addQuestion(question: Omit<QuestionManagement, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
  try {
    const questions = await AsyncStorage.getItem(QUESTIONS_KEY);
    const parsedQuestions = questions ? JSON.parse(questions) as QuestionManagement[] : [];
    
    const newQuestion: QuestionManagement = {
      ...question,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    parsedQuestions.push(newQuestion);
    await AsyncStorage.setItem(QUESTIONS_KEY, JSON.stringify(parsedQuestions));
    
    // Update category question count
    await updateCategoryQuestionCount(question.categoryId);
  } catch (error) {
    console.error('Failed to add question:', error);
  }
}

export async function updateQuestion(questionId: string, updates: Partial<QuestionManagement>): Promise<void> {
  try {
    const questions = await AsyncStorage.getItem(QUESTIONS_KEY);
    const parsedQuestions = questions ? JSON.parse(questions) as QuestionManagement[] : [];
    
    const index = parsedQuestions.findIndex(q => q.id === questionId);
    if (index !== -1) {
      parsedQuestions[index] = { 
        ...parsedQuestions[index], 
        ...updates, 
        updatedAt: new Date() 
      };
      await AsyncStorage.setItem(QUESTIONS_KEY, JSON.stringify(parsedQuestions));
    }
  } catch (error) {
    console.error('Failed to update question:', error);
  }
}

export async function deleteQuestion(questionId: string): Promise<void> {
  try {
    const questions = await AsyncStorage.getItem(QUESTIONS_KEY);
    const parsedQuestions = questions ? JSON.parse(questions) as QuestionManagement[] : [];
    
    const questionToDelete = parsedQuestions.find(q => q.id === questionId);
    const filteredQuestions = parsedQuestions.filter(q => q.id !== questionId);
    
    await AsyncStorage.setItem(QUESTIONS_KEY, JSON.stringify(filteredQuestions));
    
    // Update category question count
    if (questionToDelete) {
      await updateCategoryQuestionCount(questionToDelete.categoryId);
    }
  } catch (error) {
    console.error('Failed to delete question:', error);
  }
}

async function updateCategoryQuestionCount(categoryId: string): Promise<void> {
  try {
    const questions = await getAllQuestions();
    const categoryQuestions = questions.filter(q => q.categoryId === categoryId);
    const questionCount = categoryQuestions.length;
    
    await updateCategory(categoryId, { questionCount });
  } catch (error) {
    console.error('Failed to update category question count:', error);
  }
}

// Admin Stats
export async function getAdminStats(): Promise<AdminStats> {
  try {
    const users = await getAllUsers();
    const categories = await getAllCategories();
    const questions = await getAllQuestions();
    const histories = await getHistory();
    
    const activeUsers = users.filter(u => u.isActive).length;
    const totalQuizzesPlayed = histories.length;
    const totalScore = histories.reduce((sum, h) => sum + h.score, 0);
    const totalQuestions = histories.reduce((sum, h) => sum + h.total, 0);
    const averageScore = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;

    return {
      totalUsers: users.length,
      activeUsers,
      totalCategories: categories.length,
      totalQuestions: questions.length,
      totalQuizzesPlayed,
      averageScore
    };
  } catch {
    return {
      totalUsers: 0,
      activeUsers: 0,
      totalCategories: 0,
      totalQuestions: 0,
      totalQuizzesPlayed: 0,
      averageScore: 0
    };
  }
}

// User History for Admin
export async function getAllUsersHistory(): Promise<UserHistory[]> {
  try {
    const histories = await getHistory();
    
    return histories.map(h => ({
      id: Math.random().toString(36).substr(2, 9),
      userName: (h as any).userName || 'Unknown',
      categoryId: h.categoryId,
      categoryTitle: h.categoryId, // Would need to map to actual category title
      score: h.score,
      total: h.total,
      percentage: h.total > 0 ? Math.round((h.score / h.total) * 100) : 0,
      timeSpent: h.timeSpent,
      difficulty: h.difficulty || 'medium',
      completedAt: h.completedAt
    }));
  } catch {
    return [];
  }
}
