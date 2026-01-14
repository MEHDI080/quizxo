import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  setDoc,
  query, 
  where, 
  orderBy, 
  limit,
  Timestamp 
} from 'firebase/firestore';
import { db } from './firebaseConfig';

// Collection references
const usersCollection = collection(db, 'users');
const categoriesCollection = collection(db, 'categories');
const questionsCollection = collection(db, 'questions');
const quizResultsCollection = collection(db, 'quizResults');

// User services
export const userService = {
  async createUser(userData: any) {
    // If uid is provided, use it as the document ID
    if (userData.uid) {
      const userRef = doc(db, 'users', userData.uid);
      await setDoc(userRef, {
        ...userData,
        createdAt: Timestamp.now(),
        totalQuizzes: 0,
        totalScore: 0,
        averageScore: 0,
        isActive: true
      });
      return userData.uid;
    }

    // Fallback for when no uid is provided
    const docRef = await addDoc(usersCollection, {
      ...userData,
      createdAt: Timestamp.now(),
      totalQuizzes: 0,
      totalScore: 0,
      averageScore: 0,
      isActive: true
    });
    return docRef.id;
  },

  async getUserByUserName(userName: string) {
    const q = query(usersCollection, where('userName', '==', userName), where('isActive', '==', true));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }
    return null;
  },

  async getAllUsers() {
    const querySnapshot = await getDocs(usersCollection);
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return { 
        id: doc.id, 
        ...data,
        createdAt: data.createdAt ? (data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(data.createdAt)) : null,
        lastLogin: data.lastLogin ? (data.lastLogin instanceof Timestamp ? data.lastLogin.toDate() : new Date(data.lastLogin)) : null
      };
    });
  },

  async updateUser(userId: string, updateData: any) {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, updateData);
    const updatedDoc = await getDoc(userRef);
    return { id: updatedDoc.id, ...updatedDoc.data() };
  },

  async deleteUser(userId: string) {
    const userRef = doc(db, 'users', userId);
    await deleteDoc(userRef);
    return true;
  },

  async updateUserStats(userName: string, score: number, total: number) {
    const user = await this.getUserByUserName(userName);
    if (user) {
      const userTyped = user as any;
      const newTotalQuizzes = (userTyped.totalQuizzes || 0) + 1;
      const newTotalScore = (userTyped.totalScore || 0) + score;
      const newAverageScore = newTotalScore / newTotalQuizzes;
      
      await this.updateUser(user.id, {
        totalQuizzes: newTotalQuizzes,
        totalScore: newTotalScore,
        averageScore: newAverageScore
      });
    }
  }
};

// Category services
export const categoryService = {
  async createCategory(categoryData: any) {
    const docRef = await addDoc(categoriesCollection, {
      ...categoryData,
      createdAt: Timestamp.now(),
      questionCount: 0,
      isActive: true
    });
    return docRef.id;
  },

  async getAllCategories(includeInactive: boolean = false) {
    let q;
    if (includeInactive) {
      q = query(categoriesCollection, orderBy('createdAt', 'desc'));
    } else {
      q = query(categoriesCollection, where('isActive', '==', true));
    }
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async getCategoryById(categoryId: string) {
    const categoryRef = doc(db, 'categories', categoryId);
    const categoryDoc = await getDoc(categoryRef);
    if (categoryDoc.exists()) {
      return { id: categoryDoc.id, ...categoryDoc.data() };
    }
    return null;
  },

  async updateCategory(categoryId: string, updateData: any) {
    const categoryRef = doc(db, 'categories', categoryId);
    await updateDoc(categoryRef, updateData);
    const updatedDoc = await getDoc(categoryRef);
    return { id: updatedDoc.id, ...updatedDoc.data() };
  },

  async deleteCategory(categoryId: string) {
    const categoryRef = doc(db, 'categories', categoryId);
    await deleteDoc(categoryRef);
    
    // Also delete associated questions
    const q = query(questionsCollection, where('categoryId', '==', categoryId));
    const querySnapshot = await getDocs(q);
    querySnapshot.docs.forEach(async (doc) => {
      await deleteDoc(doc.ref);
    });
    
    return true;
  }
};

// Question services
export const questionService = {
  async createQuestion(questionData: any) {
    const docRef = await addDoc(questionsCollection, {
      ...questionData,
      createdAt: Timestamp.now(),
      isActive: true
    });
    
    // Update category question count
    await this.updateCategoryQuestionCount(questionData.categoryId);
    
    return docRef.id;
  },

  async getAllQuestions() {
    const querySnapshot = await getDocs(questionsCollection);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async getQuestionsByCategory(categoryId: string) {
    const q = query(
      questionsCollection, 
      where('categoryId', '==', categoryId), 
      where('isActive', '==', true)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async getQuestionById(questionId: string) {
    const questionRef = doc(db, 'questions', questionId);
    const questionDoc = await getDoc(questionRef);
    if (questionDoc.exists()) {
      return { id: questionDoc.id, ...questionDoc.data() };
    }
    return null;
  },

  async updateQuestion(questionId: string, updateData: any) {
    const questionRef = doc(db, 'questions', questionId);
    await updateDoc(questionRef, updateData);
    const updatedDoc = await getDoc(questionRef);
    
    // Update category question count if needed
    const question = { id: updatedDoc.id, ...updatedDoc.data() } as any;
    await this.updateCategoryQuestionCount(question.categoryId);
    
    return question;
  },

  async deleteQuestion(questionId: string) {
    const questionRef = doc(db, 'questions', questionId);
    const questionDoc = await getDoc(questionRef);
    const question = { id: questionDoc.id, ...questionDoc.data() } as any;
    
    await deleteDoc(questionRef);
    
    // Update category question count
    await this.updateCategoryQuestionCount(question.categoryId);
    
    return true;
  },

  async getQuestionsForQuiz(categoryId: string, limitCount: number = 5) {
    const q = query(
      questionsCollection, 
      where('categoryId', '==', categoryId), 
      where('isActive', '==', true),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async updateCategoryQuestionCount(categoryId: string) {
    const q = query(questionsCollection, where('categoryId', '==', categoryId), where('isActive', '==', true));
    const querySnapshot = await getDocs(q);
    const count = querySnapshot.size;
    
    try {
      await categoryService.updateCategory(categoryId, { questionCount: count });
    } catch (error) {
      console.warn('Failed to update category questionCount for', categoryId, error);
    }
  }
};

// Quiz result services
export const quizResultService = {
  async createQuizResult(resultData: any) {
    const docRef = await addDoc(quizResultsCollection, {
      ...resultData,
      completedAt: Timestamp.now(),
      createdAt: Timestamp.now()
    });
    
    // Update user stats
    await userService.updateUserStats(resultData.userName, resultData.score, resultData.total);
    
    return docRef.id;
  },

  async getUserQuizHistory(userName: string) {
    const q = query(
      quizResultsCollection, 
      where('userName', '==', userName),
      orderBy('completedAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async getAllUsersQuizHistory() {
    const q = query(quizResultsCollection, orderBy('completedAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async getQuizHistoryByCategory(categoryId: string) {
    const q = query(
      quizResultsCollection, 
      where('categoryId', '==', categoryId),
      orderBy('completedAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async getQuizStats(userName?: string) {
    let q;
    if (userName) {
      q = query(quizResultsCollection, where('userName', '==', userName));
    } else {
      q = query(quizResultsCollection);
    }
    
    const querySnapshot = await getDocs(q);
    const results = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
    
    if (results.length === 0) {
      return {
        totalQuizzes: 0,
        averageScore: 0,
        bestScore: 0,
        totalTimeSpent: 0
      };
    }
    
    const totalQuizzes = results.length;
    const totalScore = results.reduce((sum, r) => sum + (r.percentage || 0), 0);
    const averageScore = totalScore / totalQuizzes;
    const bestScore = Math.max(...results.map(r => r.percentage || 0));
    const totalTimeSpent = results.reduce((sum, r) => sum + (r.timeSpent || 0), 0);
    
    return {
      totalQuizzes,
      averageScore,
      bestScore,
      totalTimeSpent
    };
  }
};
