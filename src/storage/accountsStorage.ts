import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

export type StoredAccount = {
  userName: string;
  salt: string;
  passwordHash: string;
  createdAt: number;
};

const ACCOUNTS_KEY = 'quizxo_accounts_v1';

async function hashPassword(password: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}`
  );
}

function normalizeUserName(userName: string): string {
  return userName.trim().toLowerCase();
}

export async function getAccounts(): Promise<StoredAccount[]> {
  const raw = await AsyncStorage.getItem(ACCOUNTS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as StoredAccount[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function setAccounts(accounts: StoredAccount[]): Promise<void> {
  await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export async function findAccount(userName: string): Promise<StoredAccount | null> {
  const accounts = await getAccounts();
  const key = normalizeUserName(userName);
  return accounts.find((a) => normalizeUserName(a.userName) === key) ?? null;
}

export async function createAccount(userName: string, password: string): Promise<StoredAccount> {
  const accounts = await getAccounts();
  const key = normalizeUserName(userName);

  if (accounts.some((a) => normalizeUserName(a.userName) === key)) {
    throw new Error('Ce nom existe déjà.');
  }

  const bytes = await Crypto.getRandomBytesAsync(16);
  const salt = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const passwordHash = await hashPassword(password, salt);

  const acc: StoredAccount = {
    userName: userName.trim(),
    salt,
    passwordHash,
    createdAt: Date.now(),
  };

  await setAccounts([acc, ...accounts]);
  return acc;
}

export async function verifyPassword(userName: string, password: string): Promise<boolean> {
  const acc = await findAccount(userName);
  if (!acc) return false;
  const passwordHash = await hashPassword(password, acc.salt);
  return passwordHash === acc.passwordHash;
}
