import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const getApiBaseUrl = () => {
  // 1. Try from Expo Config (app.json)
  const manifestUrl = Constants.expoConfig?.extra?.apiUrl;
  if (manifestUrl) return manifestUrl;
  
  // 2. Try from environment variable
  if (process.env.API_BASE_URL) return process.env.API_BASE_URL;

  // 3. Fallback for Android Emulator
  // if (Platform.OS === 'android') return 'http://10.0.2.2:5000';
  
  // 4. Default fallback
  return 'http://localhost:5000';
};

const API_BASE = getApiBaseUrl();
console.log('🔌 API Base URL:', API_BASE);

const TOKEN_KEY = 'quizxo_token_v1';

export async function setToken(token: string | null): Promise<void> {
  if (!token) {
    await AsyncStorage.removeItem(TOKEN_KEY);
  } else {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  }
}

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export type ApiResponse<T = any> = {
  success: boolean;
  data?: T | null;
  message?: string;
};

export async function apiFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}/api${path}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  let body: any = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }

  if (!res.ok) {
    const message = body?.message || body?.error || res.statusText || 'Erreur API';
    const err: any = new Error(message);
    err.status = res.status;
    err.body = body;
    throw err;
  }

  return body?.data ?? body;
}
