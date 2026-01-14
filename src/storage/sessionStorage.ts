import AsyncStorage from '@react-native-async-storage/async-storage';

const CURRENT_USER_KEY = 'quizxo_current_user_v1';

export async function getCurrentUserName(): Promise<string | null> {
  return AsyncStorage.getItem(CURRENT_USER_KEY);
}

export async function setCurrentUserName(userName: string): Promise<void> {
  await AsyncStorage.setItem(CURRENT_USER_KEY, userName);
}

export async function clearCurrentUserName(): Promise<void> {
  await AsyncStorage.removeItem(CURRENT_USER_KEY);
}
