import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function validatePassword(password: string): { valid: boolean; message?: string } {
  if (password.length < 4) {
    return { valid: false, message: 'Le mot de passe doit contenir au moins 4 caractères' };
  }
  return { valid: true };
}

export function validateUserName(userName: string): { valid: boolean; message?: string } {
  const trimmed = userName.trim();
  
  if (trimmed.length < 2) {
    return { valid: false, message: 'Le nom d\'utilisateur doit contenir au moins 2 caractères' };
  }
  
  if (trimmed.length > 50) {
    return { valid: false, message: 'Le nom d\'utilisateur ne peut pas dépasser 50 caractères' };
  }
  
  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return { valid: false, message: 'Le nom d\'utilisateur ne peut contenir que des lettres, chiffres, tirets et underscores' };
  }
  
  return { valid: true };
}
