import { categoryService } from '../firebase/firestoreService';

export class CategoryService {
  static async createCategory(categoryData: {
    title: string;
    icon: string;
    color: string;
    description?: string;
  }) {
    const categoryId = await categoryService.createCategory({
      ...categoryData,
      isActive: true
    });
    return { id: categoryId, ...categoryData };
  }

  static async getAllCategories(includeInactive: boolean = false) {
    return await categoryService.getAllCategories(includeInactive);
  }

  static async getCategoryById(categoryId: string) {
    return await categoryService.getCategoryById(categoryId);
  }

  static async updateCategory(categoryId: string, updateData: any) {
    return await categoryService.updateCategory(categoryId, updateData);
  }

  static async deleteCategory(categoryId: string) {
    return await categoryService.deleteCategory(categoryId);
  }

  static async getCategoryQuestionCount(categoryId: string) {
    const categories = await categoryService.getAllCategories();
    const category = categories.find(cat => cat.id === categoryId);
    return category ? (category as any).questionCount : 0;
  }

  static async updateAllCategoriesQuestionCount() {
    // This is handled automatically in the firestore service
    return;
  }
}
