import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../theme/colors';
import { LoginScreen } from '../screens/LoginScreen';
import { SignUpScreen } from '../screens/SignUpScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { QuizCategoriesScreen } from '../screens/QuizCategoriesScreen';
import { QuizScreen } from '../screens/QuizScreen';
import { ResultScreen } from '../screens/ResultScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { AdminLoginScreen } from '../screens/AdminLoginScreen';
import { AdminDashboardScreen } from '../screens/AdminDashboardScreen';
import { UserManagementScreen } from '../screens/UserManagementScreen';
import { CategoryManagementScreen } from '../screens/CategoryManagementScreen';
import { QuestionManagementScreen } from '../screens/QuestionManagementScreen';
import { AdminHistoryScreen } from '../screens/AdminHistoryScreen';
import { useAuth } from '../context/AuthContext';
import type { RootStackParamList } from '../types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'transparent',
    card: 'transparent',
    text: colors.text,
    border: 'transparent',
    primary: colors.primary,
    notification: colors.primary,
  },
};

export function AppNavigator() {
  const { userName } = useAuth();

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerTransparent: true,
          headerTitleStyle: { color: colors.text },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.bgTop },
          animation: 'default',
          gestureEnabled: true,
          gestureDirection: 'horizontal',
          animationTypeForReplace: 'push',
        }}
      >
        {userName === 'admin' ? (
           // ADMIN NAVIGATION
           <>
            <Stack.Screen
              name="AdminDashboard"
              component={AdminDashboardScreen}
              options={{ title: 'Administration', headerShown: false }}
            />
            <Stack.Screen
              name="UserManagement"
              component={UserManagementScreen}
              options={{ title: 'Utilisateurs', headerShown: false }}
            />
            <Stack.Screen
              name="CategoryManagement"
              component={CategoryManagementScreen}
              options={{ title: 'Catégories', headerShown: false }}
            />
            <Stack.Screen
              name="QuestionManagement"
              component={QuestionManagementScreen}
              options={{ title: 'Questions', headerShown: false }}
            />
            <Stack.Screen
              name="AdminHistory"
              component={AdminHistoryScreen}
              options={{ title: 'Historique Global', headerShown: false }}
            />
            {/* Fallback to Home for consistency if needed, but AdminDashboard is root */}
           </>
        ) : userName ? (
           // USER NAVIGATION
          <>
            <Stack.Screen
              name="Home"
              component={DashboardScreen}
              options={{ 
                title: 'QuizXO',
                headerShown: false,
                gestureEnabled: false,
              }}
            />
            <Stack.Screen
              name="QuizCategories"
              component={QuizCategoriesScreen}
              options={{ 
                title: 'Catégories',
                headerShown: false,
                gestureEnabled: true,
                presentation: 'card',
              }}
            />
            <Stack.Screen
              name="Quiz"
              component={QuizScreen}
              options={{ 
                title: 'Quiz',
                headerShown: false,
                gestureEnabled: false,
              }}
            />
            <Stack.Screen
              name="Result"
              component={ResultScreen}
              options={{ 
                title: 'Résultat', 
                headerBackVisible: false,
                headerShown: false,
                gestureEnabled: false,
              }}
            />
            <Stack.Screen
              name="History"
              component={HistoryScreen}
              options={{ 
                title: 'Historique', 
                presentation: 'modal',
                headerShown: false,
                gestureEnabled: true,
                animation: 'slide_from_bottom',
              }}
            />
          </>
        ) : (
          // AUTH NAVIGATION
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ title: 'Connexion', headerShown: false }}
            />
            <Stack.Screen
              name="SignUp"
              component={SignUpScreen}
              options={{ title: 'Inscription', headerShown: false }}
            />
             {/* Admin screens are protected by auth state, so they are not needed here publicly except AdminLogin if used separately */}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
