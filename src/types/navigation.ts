export type RootStackParamList = {
  Login: undefined;
  SignUp: undefined;
  Home: undefined;
  QuizCategories: undefined;
  Quiz: {
    categoryId: string;
    categoryName?: string;
  };
  Result: {
    categoryId: string;
    score: number;
    total: number;
  };
  History: undefined;
  AdminLogin: undefined;
  AdminDashboard: undefined;
  UserManagement: undefined;
  CategoryManagement: undefined;
  QuestionManagement: undefined;
  AdminHistory: undefined;
};
