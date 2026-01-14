import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  id: string;
  userName: string;
  email?: string;
  password: string;
  isActive: boolean;
  createdAt: string;
  totalQuizzes: number;
  totalScore: number;
  averageScore: number;
}

interface Category {
  id: string;
  title: string;
  icon: string;
  color: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  questionCount: number;
}

interface Question {
  id: string;
  categoryId: string;
  question: string;
  options: string[];
  correctAnswer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  type: 'multiple' | 'boolean';
  isActive: boolean;
  createdAt: string;
}

interface QuizResult {
  id: string;
  userName: string;
  categoryId: string;
  categoryTitle: string;
  score: number;
  total: number;
  percentage: number;
  timeSpent: number;
  difficulty: string;
  completedAt: string;
  createdAt: string;
}

class LocalDatabase {
  private static instance: LocalDatabase;
  private users: User[] = [];
  private categories: Category[] = [];
  private questions: Question[] = [];
  private quizResults: QuizResult[] = [];

  static getInstance(): LocalDatabase {
    if (!LocalDatabase.instance) {
      LocalDatabase.instance = new LocalDatabase();
    }
    return LocalDatabase.instance;
  }

  async initialize(): Promise<void> {
    try {
      const [usersData, categoriesData, questionsData, resultsData] = await Promise.all([
        AsyncStorage.getItem('users'),
        AsyncStorage.getItem('categories'),
        AsyncStorage.getItem('questions'),
        AsyncStorage.getItem('quizResults')
      ]);

      this.users = usersData ? JSON.parse(usersData) : [];
      this.categories = categoriesData ? JSON.parse(categoriesData) : [];
      this.questions = questionsData ? JSON.parse(questionsData) : [];
      this.quizResults = resultsData ? JSON.parse(resultsData) : [];

      // Initialize default categories if empty
      if (this.categories.length === 0) {
        await this.createDefaultCategories();
      }
    } catch (error) {
      console.error('Failed to initialize local database:', error);
    }
  }

  private async createDefaultCategories(): Promise<void> {
    const defaultCategories: Category[] = [
      {
        id: '1',
        title: 'Science',
        icon: 'flask',
        color: '#3498DB',
        description: 'Questions sur les sciences, la physique, la chimie et la biologie',
        isActive: true,
        createdAt: new Date().toISOString(),
        questionCount: 0
      },
      {
        id: '2',
        title: 'Histoire',
        icon: 'book',
        color: '#9B59B6',
        description: 'Questions sur l\'histoire mondiale, les événements et les personnages',
        isActive: true,
        createdAt: new Date().toISOString(),
        questionCount: 0
      },
      {
        id: '3',
        title: 'Géographie',
        icon: 'globe',
        color: '#1ABC9C',
        description: 'Questions sur les pays, les capitales et les phénomènes géographiques',
        isActive: true,
        createdAt: new Date().toISOString(),
        questionCount: 0
      },
      {
        id: '4',
        title: 'Littérature',
        icon: 'musical-notes',
        color: '#F39C12',
        description: 'Questions sur les livres, les auteurs et les mouvements littéraires',
        isActive: true,
        createdAt: new Date().toISOString(),
        questionCount: 0
      },
      {
        id: '5',
        title: 'Sports',
        icon: 'football',
        color: '#E74C3C',
        description: 'Questions sur les sports, les athlètes et les compétitions',
        isActive: true,
        createdAt: new Date().toISOString(),
        questionCount: 0
      },
      {
        id: '6',
        title: 'Technologie',
        icon: 'desktop',
        color: '#34495E',
        description: 'Questions sur l\'informatique, les gadgets et l\'innovation',
        isActive: true,
        createdAt: new Date().toISOString(),
        questionCount: 0
      },
      {
        id: '7',
        title: 'Art',
        icon: 'palette',
        color: '#8E44AD',
        description: 'Questions sur les peintres, les mouvements artistiques et les œuvres',
        isActive: true,
        createdAt: new Date().toISOString(),
        questionCount: 0
      },
      {
        id: '8',
        title: 'Divertissement',
        icon: 'game-controller',
        color: '#E67E22',
        description: 'Questions sur les films, la musique et les jeux vidéo',
        isActive: true,
        createdAt: new Date().toISOString(),
        questionCount: 0
      }
    ];

    this.categories = defaultCategories;
    await AsyncStorage.setItem('categories', JSON.stringify(defaultCategories));
  }

  // User methods
  async createUser(userData: Omit<User, 'id' | 'createdAt' | 'totalQuizzes' | 'totalScore' | 'averageScore'>): Promise<User> {
    const user: User = {
      id: Date.now().toString(),
      ...userData,
      createdAt: new Date().toISOString(),
      totalQuizzes: 0,
      totalScore: 0,
      averageScore: 0
    };

    this.users.push(user);
    await AsyncStorage.setItem('users', JSON.stringify(this.users));
    return user;
  }

  async getUserByUserName(userName: string): Promise<User | null> {
    return this.users.find(user => user.userName === userName && user.isActive) || null;
  }

  async getAllUsers(): Promise<User[]> {
    return [...this.users].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async updateUser(userId: string, updateData: Partial<User>): Promise<User | null> {
    const index = this.users.findIndex(user => user.id === userId);
    if (index === -1) return null;

    this.users[index] = { ...this.users[index], ...updateData };
    await AsyncStorage.setItem('users', JSON.stringify(this.users));
    return this.users[index];
  }

  async deleteUser(userId: string): Promise<boolean> {
    const index = this.users.findIndex(user => user.id === userId);
    if (index === -1) return false;

    this.users.splice(index, 1);
    await AsyncStorage.setItem('users', JSON.stringify(this.users));
    return true;
  }

  async updateUserStats(userName: string, score: number, total: number): Promise<void> {
    const user = this.users.find(u => u.userName === userName);
    if (user) {
      user.totalQuizzes += 1;
      user.totalScore += score;
      user.averageScore = user.totalScore / user.totalQuizzes;
      await AsyncStorage.setItem('users', JSON.stringify(this.users));
    }
  }

  // Category methods
  async createCategory(categoryData: Omit<Category, 'id' | 'createdAt' | 'questionCount'>): Promise<Category> {
    const category: Category = {
      id: Date.now().toString(),
      ...categoryData,
      createdAt: new Date().toISOString(),
      questionCount: 0
    };

    this.categories.push(category);
    await AsyncStorage.setItem('categories', JSON.stringify(this.categories));
    return category;
  }

  async getAllCategories(): Promise<Category[]> {
    return this.categories.filter(cat => cat.isActive);
  }

  async updateCategory(categoryId: string, updateData: Partial<Category>): Promise<Category | null> {
    const index = this.categories.findIndex(cat => cat.id === categoryId);
    if (index === -1) return null;

    this.categories[index] = { ...this.categories[index], ...updateData };
    await AsyncStorage.setItem('categories', JSON.stringify(this.categories));
    return this.categories[index];
  }

  async deleteCategory(categoryId: string): Promise<boolean> {
    const index = this.categories.findIndex(cat => cat.id === categoryId);
    if (index === -1) return false;

    this.categories.splice(index, 1);
    // Also delete associated questions
    this.questions = this.questions.filter(q => q.categoryId !== categoryId);
    
    await Promise.all([
      AsyncStorage.setItem('categories', JSON.stringify(this.categories)),
      AsyncStorage.setItem('questions', JSON.stringify(this.questions))
    ]);
    return true;
  }

  // Question methods
  async createQuestion(questionData: Omit<Question, 'id' | 'createdAt'>): Promise<Question> {
    const question: Question = {
      id: Date.now().toString(),
      ...questionData,
      createdAt: new Date().toISOString()
    };

    this.questions.push(question);
    
    // Update category question count
    const categoryIndex = this.categories.findIndex(cat => cat.id === questionData.categoryId);
    if (categoryIndex !== -1) {
      this.categories[categoryIndex].questionCount += 1;
    }

    await Promise.all([
      AsyncStorage.setItem('questions', JSON.stringify(this.questions)),
      AsyncStorage.setItem('categories', JSON.stringify(this.categories))
    ]);
    return question;
  }

  async getAllQuestions(): Promise<Question[]> {
    return [...this.questions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getQuestionsByCategory(categoryId: string): Promise<Question[]> {
    return this.questions.filter(q => q.categoryId === categoryId && q.isActive)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async updateQuestion(questionId: string, updateData: Partial<Question>): Promise<Question | null> {
    const index = this.questions.findIndex(q => q.id === questionId);
    if (index === -1) return null;

    this.questions[index] = { ...this.questions[index], ...updateData };
    await AsyncStorage.setItem('questions', JSON.stringify(this.questions));
    return this.questions[index];
  }

  async deleteQuestion(questionId: string): Promise<boolean> {
    const index = this.questions.findIndex(q => q.id === questionId);
    if (index === -1) return false;

    const question = this.questions[index];
    this.questions.splice(index, 1);
    
    // Update category question count
    const categoryIndex = this.categories.findIndex(cat => cat.id === question.categoryId);
    if (categoryIndex !== -1) {
      this.categories[categoryIndex].questionCount -= 1;
    }

    await Promise.all([
      AsyncStorage.setItem('questions', JSON.stringify(this.questions)),
      AsyncStorage.setItem('categories', JSON.stringify(this.categories))
    ]);
    return true;
  }

  // Quiz result methods
  async createQuizResult(resultData: Omit<QuizResult, 'id' | 'createdAt'>): Promise<QuizResult> {
    const result: QuizResult = {
      id: Date.now().toString(),
      ...resultData,
      createdAt: new Date().toISOString()
    };

    this.quizResults.push(result);
    await AsyncStorage.setItem('quizResults', JSON.stringify(this.quizResults));
    
    // Update user stats
    await this.updateUserStats(resultData.userName, resultData.score, resultData.total);
    
    return result;
  }

  async getUserQuizHistory(userName: string): Promise<QuizResult[]> {
    return this.quizResults.filter(r => r.userName === userName)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
  }

  async getAllUsersQuizHistory(): Promise<QuizResult[]> {
    return this.quizResults.sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
  }

  async getQuizStats(userName?: string): Promise<{
    totalQuizzes: number;
    averageScore: number;
    bestScore: number;
    totalTimeSpent: number;
  }> {
    const filteredResults = userName 
      ? this.quizResults.filter(r => r.userName === userName)
      : this.quizResults;

    if (filteredResults.length === 0) {
      return {
        totalQuizzes: 0,
        averageScore: 0,
        bestScore: 0,
        totalTimeSpent: 0
      };
    }

    const totalQuizzes = filteredResults.length;
    const totalScore = filteredResults.reduce((sum, r) => sum + r.percentage, 0);
    const averageScore = totalScore / totalQuizzes;
    const bestScore = Math.max(...filteredResults.map(r => r.percentage));
    const totalTimeSpent = filteredResults.reduce((sum, r) => sum + r.timeSpent, 0);

    return {
      totalQuizzes,
      averageScore,
      bestScore,
      totalTimeSpent
    };
  }
}

export const localDB = LocalDatabase.getInstance();
