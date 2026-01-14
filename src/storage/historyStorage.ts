import AsyncStorage from '@react-native-async-storage/async-storage';
import type { QuizResult } from '../types/quiz';
import { getCurrentUserName } from './sessionStorage';

const HISTORY_KEY_PREFIX = 'quizxo_history_v1_';
const OLD_GLOBAL_HISTORY_KEY = 'quizxo_history_v1'; // Ancienne clé globale (pour migration)

function getHistoryKey(userName: string): string {
  return `${HISTORY_KEY_PREFIX}${userName}`;
}

// Fonction de migration pour nettoyer l'ancien historique global
async function migrateOldHistoryIfNeeded(): Promise<void> {
  try {
    const oldHistory = await AsyncStorage.getItem(OLD_GLOBAL_HISTORY_KEY);
    if (oldHistory) {
      // Supprimer l'ancien historique global pour éviter les conflits
      await AsyncStorage.removeItem(OLD_GLOBAL_HISTORY_KEY);
    }
  } catch {
    // Ignorer les erreurs de migration
  }
}

export async function getHistory(): Promise<QuizResult[]> {
  const userName = await getCurrentUserName();
  if (!userName) return [];
  
  // Migrer l'ancien historique si nécessaire (une seule fois)
  await migrateOldHistoryIfNeeded();
  
  const key = getHistoryKey(userName);
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as QuizResult[];
    // Filtrer pour s'assurer que seuls les résultats de cet utilisateur sont retournés
    const filtered = Array.isArray(parsed) 
      ? parsed.filter(item => item.userName === userName)
      : [];
    return filtered;
  } catch {
    return [];
  }
}

export async function addHistoryItem(item: QuizResult): Promise<void> {
  const userName = await getCurrentUserName();
  if (!userName) return;
  
  // S'assurer que l'item appartient à l'utilisateur actuel
  const itemWithUser = { ...item, userName };
  
  const key = getHistoryKey(userName);
  const current = await getHistory();
  const next = [itemWithUser, ...current].slice(0, 100);
  await AsyncStorage.setItem(key, JSON.stringify(next));
}

export async function clearUserHistory(userName: string): Promise<void> {
  const key = getHistoryKey(userName);
  await AsyncStorage.removeItem(key);
}
