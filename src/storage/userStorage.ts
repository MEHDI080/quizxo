import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_NAME_KEY = 'quizxo_user_name';

export async function getStoredUserName(): Promise<string | null> {
  return AsyncStorage.getItem(USER_NAME_KEY);
}

export async function setStoredUserName(userName: string): Promise<void> {
  await AsyncStorage.setItem(USER_NAME_KEY, userName);
}

export async function clearStoredUserName(): Promise<void> {
  await AsyncStorage.removeItem(USER_NAME_KEY);
}
