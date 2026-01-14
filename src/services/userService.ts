import { userService } from '../firebase/firestoreService';

export class UserService {
  static async createUser(userData: {
    userName: string;
    email?: string;
    password?: string;
    uid?: string;
  }) {
    const userId = await userService.createUser({
      ...userData,
      isActive: true
    });
    return { id: userId, ...userData };
  }

  static async getUserByUserName(userName: string) {
    return await userService.getUserByUserName(userName);
  }

  static async getAllUsers() {
    return await userService.getAllUsers();
  }

  static async updateUser(userId: string, updateData: any) {
    return await userService.updateUser(userId, updateData);
  }

  static async deleteUser(userId: string) {
    return await userService.deleteUser(userId);
  }

  static async updateUserStats(userName: string, score: number, total: number) {
    return await userService.updateUserStats(userName, score, total);
  }

  static async getUserStats(userName: string) {
    const user = await userService.getUserByUserName(userName);
    if (!user) return null;
    
    const userTyped = user as any;
    return {
      totalQuizzes: userTyped.totalQuizzes || 0,
      totalScore: userTyped.totalScore || 0,
      averageScore: userTyped.averageScore || 0
    };
  }
}
