import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { initializeAuth } from 'firebase/auth';
import * as Auth from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import appJson from '../../app.json';

const extra: any = (appJson as any)?.expo?.extra?.firebase;
export const firebaseConfig = extra ?? {
  apiKey: "AIzaSyDemoKey-ReplaceWithYourActualKey",
  authDomain: "quizxo-app.firebaseapp.com",
  projectId: "quizxo-app",
  storageBucket: "quizxo-app.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);

// Workaround for TypeScript error where getReactNativePersistence is not found in types
// We use 'as any' to access the internal property which exists at runtime in the React Native build
const getReactNativePersistence = (Auth as any).getReactNativePersistence;

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence ? getReactNativePersistence(ReactNativeAsyncStorage) : undefined,
});

export default app;
