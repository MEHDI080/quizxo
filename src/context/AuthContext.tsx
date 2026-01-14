import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { clearCurrentUserName, getCurrentUserName, setCurrentUserName } from '../storage/sessionStorage';
import { loginRemote, registerRemote, getMeRemote, hasTokenRemote, logoutRemote } from '../storage/accountsRemote';
import { setToken } from '../api/client';
import { UserService } from '../services/userService';
import { localDB } from '../database/localDatabase';
import { initializeFirebase } from '../firebase/initFirebase';
import { auth } from '../firebase/firebaseConfig';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  GoogleAuthProvider, 
  signInWithCredential, 
  PhoneAuthProvider,
  signInWithPhoneNumber,
  onAuthStateChanged,
  User
} from 'firebase/auth';

type AuthContextValue = {
  userName: string | null;
  loading: boolean;
  signIn: (userName: string, password: string) => Promise<void>;
  signUp: (userName: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  googleSignIn: (idToken: string) => Promise<void>;
  startPhoneSignIn: (phoneNumber: string, verifier: any) => Promise<string>;
  confirmPhoneSignIn: (verificationId: string, code: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userName, setUserName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    
    // Listen for Firebase Auth state changes (Persistence)
    const unsubscribe = onAuthStateChanged(auth, async (user: User | null) => {
      if (user && mounted) {
        console.log("Restored Firebase session for:", user.email);
        const displayName = user.displayName || user.email?.split('@')[0] || 'User';
        setUserName(displayName);
        setLoading(false);
        // Ensure local storage is synced
        await setCurrentUserName(displayName);
      }
    });

    (async () => {
      try {
        // Initialize services
        await Promise.all([
          initializeFirebase(),
          localDB.initialize()
        ]);
        
        // Check for remote session
        const tokenExists = await hasTokenRemote();
        if (tokenExists) {
          const me = await getMeRemote();
          if (me?.user && mounted) {
            setUserName(me.user.userName);
            setLoading(false);
            return;
          }
        }

        // Check for local session
        const stored = await getCurrentUserName();
        if (mounted && stored) {
          setUserName(stored);
          setLoading(false);
        } else if (mounted) {
           // If nothing found yet, keep loading true until Firebase auth resolves?
           // Or set loading false if we want to show login screen.
           // Ideally we wait a bit, but for now let's ensure we don't block indefinitely.
           // If firebase restores, the listener above will trigger and setUserName.
           // If not, we end up here.
           // Let's only set loading false if we haven't set a user yet.
           setLoading(false);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        if (mounted) setLoading(false);
      }
    })();
    return () => { 
      mounted = false; 
      unsubscribe();
    };
  }, []);

  const signUp = useCallback(async (name: string, password: string) => {
    const trimmed = name.trim();
    if (trimmed.length < 2) throw new Error('Nom trop court.');
    // Firebase requires at least 6 characters
    if (password.length < 6) throw new Error('Le mot de passe doit contenir au moins 6 caractères.');

    try {
      // Remove accents/spaces for email generation to avoid invalid-email error
      const cleanName = trimmed
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // remove accents
        .replace(/[^a-zA-Z0-9]/g, "") // keep only alphanumeric
        .toLowerCase();

      if (cleanName.length < 2) throw new Error('Utilisez des caractères alphanumériques pour votre nom.');

      // 1. Create User in Firebase Auth
      const email = `${cleanName}@quizxo.app`;
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // 2. Create User Profile in Firestore via UserService
      await UserService.createUser({
        uid: userCredential.user.uid,
        userName: trimmed,
        email: email
      });

      // 3. Update Local State
      await setCurrentUserName(trimmed);
      setUserName(trimmed);
      
      // Initialize Firebase Data (Categories/Questions) if empty
      initializeFirebase().catch(console.error);
      
      console.log("Successfully registered in Firebase");
    } catch (error: any) {
      console.error("Sign Up Error:", error.code, error.message);
      // Map common Firebase errors to user-friendly messages
      if (error.code === 'auth/email-already-in-use') throw new Error('Ce nom d’utilisateur est déjà pris.');
      if (error.code === 'permission-denied' || error.message?.includes('Missing or insufficient permissions')) {
        throw new Error('Problème de permissions Firebase. Les règles Firestore bloquent l\'écriture.');
      }
      throw new Error(error.message);
    }
  }, []);

  const signIn = useCallback(async (name: string, password: string) => {
    const trimmed = name.trim();
    const email = `${trimmed.toLowerCase()}@quizxo.app`;

    try {
      // 1. Authenticate with Firebase
      await signInWithEmailAndPassword(auth, email, password);
      
      // 2. Update Local Session
      await setCurrentUserName(trimmed);
      setUserName(trimmed);

      // Initialize Firebase Data
      initializeFirebase().catch(console.error);
    } catch (firebaseError: any) {
      console.error("Sign In Error:", firebaseError.code);
      
      // Fallback: Check remote/legacy system if Firebase fails
      try {
        const { user, token } = await loginRemote(trimmed, password);
        if (token) {
          await setCurrentUserName(user.userName);
          setUserName(user.userName);
          return;
        }
      } catch (remoteErr) {
        throw new Error('Nom d’utilisateur ou mot de passe incorrect.');
      }
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut(auth);
      await logoutRemote();
    } catch (err) {
      console.warn("Sign out warning:", err);
    } finally {
      await setToken(null);
      await clearCurrentUserName();
      setUserName(null);
    }
  }, []);

  const googleSignIn = useCallback(async (idToken: string) => {
    try {
      const credential = GoogleAuthProvider.credential(idToken);
      const userCredential = await signInWithCredential(auth, credential);
      
      const user = userCredential.user;
      const displayName = user.displayName || user.email?.split('@')[0] || 'User';
      
      // Update/Create user in Firestore
      await UserService.createUser({
        uid: user.uid,
        userName: displayName,
        email: user.email || ''
      });

      await setCurrentUserName(displayName);
      setUserName(displayName);

      // Initialize Firebase Data
      initializeFirebase().catch(console.error);
    } catch (error: any) {
      console.error("Google Sign In Error:", error);
      throw new Error(error.message);
    }
  }, []);

  const startPhoneSignIn = useCallback(async (phoneNumber: string, verifier: any) => {
    try {
      const confirmation = await signInWithPhoneNumber(auth, phoneNumber, verifier);
      return confirmation.verificationId;
    } catch (error: any) {
      console.error("Phone Auth Error:", error);
      if (error.code === 'auth/billing-not-enabled') {
        throw new Error('Le projet Firebase nécessite un plan payant pour les SMS réels. Utilisez un numéro de test (Whitelist).');
      }
      if (error.code === 'auth/quota-exceeded') {
         throw new Error('Quota SMS dépassé. Utilisez un numéro de test.');
      }
      if (error.code === 'auth/invalid-phone-number') {
        throw new Error('Numéro de téléphone invalide. Utilise le format international, par ex. +33...');
      }
      throw new Error(error.message);
    }
  }, []);

  const confirmPhoneSignIn = useCallback(async (verificationId: string, code: string) => {
    try {
      const credential = PhoneAuthProvider.credential(verificationId, code);
      const userCredential = await signInWithCredential(auth, credential);
      
      const user = userCredential.user;
      const displayName = user.phoneNumber || 'User';
      
      // Update/Create user in Firestore
      await UserService.createUser({
        uid: user.uid,
        userName: displayName,
        email: ''
      });

      await setCurrentUserName(displayName);
      setUserName(displayName);

      // Initialize Firebase Data
      initializeFirebase().catch(console.error);
    } catch (error: any) {
      console.error("Phone Verification Error:", error);
      throw new Error(error.message);
    }
  }, []);

  const value = useMemo(() => ({ 
    userName, loading, signIn, signUp, signOut, googleSignIn, startPhoneSignIn, confirmPhoneSignIn 
  }), [userName, loading, signIn, signUp, signOut, googleSignIn, startPhoneSignIn, confirmPhoneSignIn]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
