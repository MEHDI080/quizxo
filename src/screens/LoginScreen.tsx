import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import type { RootStackParamList } from '../types/navigation';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { Logo } from '../components/Logo';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { FirebaseRecaptchaVerifierModal } from 'expo-firebase-recaptcha';
const RecaptchaModal: any = FirebaseRecaptchaVerifierModal;
import { firebaseConfig } from '../firebase/firebaseConfig';
import appJson from '../../app.json';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

WebBrowser.maybeCompleteAuthSession();

export function LoginScreen({ navigation }: Props) {
  const { signIn, googleSignIn, startPhoneSignIn, confirmPhoneSignIn } = useAuth();

  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showSms, setShowSms] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [smsCode, setSmsCode] = useState('');
  const recaptchaRef = useRef<FirebaseRecaptchaVerifierModal>(null);

  const opacity = useSharedValue(0);
  const translateY = useSharedValue(14);
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.5);

  const googleCfg: any = (appJson as any)?.expo?.extra?.googleOAuth || {};
  const googleClientIds = useMemo(() => {
    const sanitize = (v: unknown) =>
      typeof v === 'string' && v.length > 0 && !v.startsWith('YOUR_') ? v : undefined;

    const webClientId = sanitize(googleCfg.webClientId ?? googleCfg.clientIdExpo);
    const iosClientId = sanitize(googleCfg.iosClientId ?? googleCfg.clientIdIos);
    const androidClientId = sanitize(googleCfg.androidClientId ?? googleCfg.clientIdAndroid);
    const expoClientId = sanitize(googleCfg.clientIdExpo ?? googleCfg.webClientId);

    return { webClientId, iosClientId, androidClientId, expoClientId };
  }, [googleCfg]);

  const hasValidGoogleClientId = useMemo(() => {
    return (
      !!googleClientIds.webClientId ||
      !!googleClientIds.iosClientId ||
      !!googleClientIds.androidClientId ||
      !!googleClientIds.expoClientId
    );
  }, [googleClientIds]);

  const resolvedClientId =
    googleClientIds.iosClientId ||
    googleClientIds.webClientId ||
    googleClientIds.expoClientId ||
    googleClientIds.androidClientId;

  const [googleRequest, googleResponse, promptGoogle] = Google.useIdTokenAuthRequest({
    clientId: resolvedClientId,
    webClientId: googleClientIds.webClientId,
    iosClientId: googleClientIds.iosClientId,
    androidClientId: googleClientIds.androidClientId,
    scopes: ['openid', 'profile', 'email'],
  });

  useEffect(() => {
    // Animation rapide et fluide pour le logo
    logoOpacity.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) });
    logoScale.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.back(1.2)) });
    
    // Animation de la carte avec délai
    opacity.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) });
    translateY.value = withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) });
  }, [opacity, translateY, logoOpacity, logoScale]);

  useEffect(() => {
    if (googleResponse?.type === 'success') {
      const idToken = (googleResponse as any)?.params?.id_token;
      if (idToken) {
        (async () => {
          try {
            await googleSignIn(idToken);
          } catch (e: any) {
            setError(e?.message ?? 'Erreur Google');
          }
        })();
      }
    }
  }, [googleResponse, googleSignIn]);

  const cardAnim = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [{ translateY: translateY.value }],
    };
  });

  const logoAnim = useAnimatedStyle(() => {
    return {
      opacity: logoOpacity.value,
      transform: [{ scale: logoScale.value }],
    };
  });

  const canSubmit = useMemo(() => {
    return userName.trim().length >= 2 && password.length >= 4;
  }, [userName, password]);

  async function onSubmit() {
    const trimmed = userName.trim();
    if (trimmed.length < 2) {
      setError('Entre un nom (au moins 2 caractères).');
      return;
    }
    if (password.length < 4) {
      setError('Mot de passe trop court (min 4).');
      return;
    }

    // Vérifier si c'est l'admin
    if (trimmed === 'admin' && password === 'admin123') {
      try {
        setSubmitting(true);
        // Tenter de se connecter avec le compte admin Firebase
        await signIn('admin', 'admin123');
        // Navigation handled automatically by AppNavigator
      } catch (e: any) {
        // Si le compte n'existe pas encore, on le crée à la volée (première fois)
        if (e.message.includes('incorrect') || e.message.includes('found')) {
           try {
              // Création silencieuse du compte admin si inexistant
              const { createUserWithEmailAndPassword } = require('firebase/auth');
              const { auth } = require('../firebase/firebaseConfig');
              await createUserWithEmailAndPassword(auth, 'admin@quizxo.app', 'admin123');
              // On réessaie le login
              await signIn('admin', 'admin123');
           } catch (creationErr: any) {
              console.error(creationErr);
              setError('Impossible de créer/connecter le compte admin Firebase.');
           }
        } else {
           setError(e.message);
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await signIn(trimmed, password);
    } catch (e: any) {
      setError(e?.message ?? 'Erreur');
    } finally {
      setSubmitting(false);
    }
  }

  async function onStartSms() {
    setError(null);
    try {
      const trimmed = phoneNumber.trim();
      if (!trimmed) {
        setError('Entre un numéro de téléphone.');
        return;
      }
      const normalized = trimmed.replace(/\s+/g, '');
      if (!normalized.startsWith('+') || normalized.length < 8) {
        setError('Numéro de téléphone invalide. Utilise le format international, par ex. +33...');
        return;
      }
      const id = await startPhoneSignIn(normalized, recaptchaRef.current);
      setVerificationId(id);
    } catch (e: any) {
      setError(e?.message ?? 'Erreur SMS');
    }
  }

  async function onConfirmSms() {
    setError(null);
    try {
      if (!verificationId) return;
      await confirmPhoneSignIn(verificationId, smsCode);
      setShowSms(false);
      setPhoneNumber('');
      setSmsCode('');
      setVerificationId(null);
    } catch (e: any) {
      setError(e?.message ?? 'Code invalide');
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.select({ ios: 'padding', android: undefined })}
    >
      {Platform.OS !== 'web' && (
        <RecaptchaModal
          ref={recaptchaRef}
          firebaseConfig={firebaseConfig}
        />
      )}
      <Animated.View style={[styles.hero, logoAnim]}>
        <Logo size={100} animated={false} />
        <Text style={styles.subtitle}>Mini Quiz Game</Text>
      </Animated.View>

      <Animated.View style={[styles.card, cardAnim]}>
        <Text style={styles.label}>Nom d’utilisateur</Text>
        <TextInput
          value={userName}
          onChangeText={(t) => {
            setUserName(t);
            if (error) setError(null);
          }}
          placeholder="Ex: Mehdi"
          placeholderTextColor="rgba(242,245,255,0.45)"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
          style={styles.input}
        />

        <Text style={[styles.label, styles.mt12]}>Mot de passe</Text>
        <TextInput
          value={password}
          onChangeText={(t) => {
            setPassword(t);
            if (error) setError(null);
          }}
          placeholder="Ton mot de passe"
          placeholderTextColor="rgba(242,245,255,0.45)"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={() => {
            if (canSubmit && !submitting) onSubmit();
          }}
          style={styles.input}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <AnimatedPressable
          onPress={() => {
            if (!submitting) onSubmit();
          }}
          disabled={!canSubmit || submitting}
          style={[styles.button, (!canSubmit || submitting) && styles.buttonDisabled]}
        >
          <View style={styles.buttonInner}>
            {submitting ? (
              <ActivityIndicator color={colors.text} />
            ) : (
              <Text style={styles.buttonText}>Se connecter</Text>
            )}
          </View>
        </AnimatedPressable>

        <AnimatedPressable
          onPress={() => navigation.replace('SignUp')}
          style={styles.linkButton}
        >
          <View style={styles.linkInner}>
            <Text style={styles.linkText}>Créer un compte</Text>
          </View>
        </AnimatedPressable>

        <AnimatedPressable
          onPress={() => {
            if (!hasValidGoogleClientId) {
              setError(
                'Google OAuth non configuré. Remplace les YOUR_*_CLIENT_ID dans app.json par de vrais identifiants Google.'
              );
              return;
            }
            if (Platform.OS === 'web') {
              promptGoogle();
            } else {
              (promptGoogle as any)({ useProxy: true });
            }
          }}
          style={[styles.linkButton, styles.mt12]}
          disabled={!googleRequest || !hasValidGoogleClientId}
        >
          <View style={[styles.linkInner, { flexDirection: 'row', gap: 8 }]}>
            <Ionicons name="logo-google" size={18} color={colors.text} />
            <Text style={styles.linkText}>Continuer avec Google</Text>
          </View>
        </AnimatedPressable>

        {Platform.OS !== 'web' && (
          <>
            <AnimatedPressable
              onPress={() => setShowSms((s) => !s)}
              style={[styles.linkButton, styles.mt12]}
            >
              <View style={[styles.linkInner, { flexDirection: 'row', gap: 8 }]}>
                <Ionicons name="call-outline" size={18} color={colors.text} />
                <Text style={styles.linkText}>Continuer avec tel</Text>
              </View>
            </AnimatedPressable>

            {showSms && (
              <View style={styles.smsBox}>
                <Text style={[styles.label, styles.mt12]}>Numéro de téléphone</Text>
                <TextInput
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  placeholder="+33 6 12 34 56 78"
                  placeholderTextColor="rgba(242,245,255,0.45)"
                  keyboardType="phone-pad"
                  style={styles.input}
                />
                {!verificationId ? (
                  <AnimatedPressable
                    onPress={onStartSms}
                    style={[styles.button, styles.mt12]}
                  >
                    <View style={styles.buttonInner}>
                      <Text style={styles.buttonText}>Envoyer le code</Text>
                    </View>
                  </AnimatedPressable>
                ) : (
                  <>
                    <Text style={[styles.label, styles.mt12]}>Code reçu par SMS</Text>
                    <TextInput
                      value={smsCode}
                      onChangeText={setSmsCode}
                      placeholder="123456"
                      placeholderTextColor="rgba(242,245,255,0.45)"
                      keyboardType="number-pad"
                      style={styles.input}
                    />
                    <AnimatedPressable
                      onPress={onConfirmSms}
                      style={[styles.button, styles.mt12]}
                    >
                      <View style={styles.buttonInner}>
                        <Text style={styles.buttonText}>Valider le code</Text>
                      </View>
                    </AnimatedPressable>
                  </>
                )}
              </View>
            )}
          </>
        )}
      </Animated.View>

      <Text style={styles.footer}>5 questions par catégorie • Score sur 5 • Historique</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    marginBottom: 32,
  },
  subtitle: {
    marginTop: 16,
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  card: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    shadowColor: colors.shadow,
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: 8,
  },
  mt12: {
    marginTop: 12,
  },
  input: {
    height: 48,
    borderRadius: 14,
    paddingHorizontal: 14,
    color: colors.text,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  error: {
    marginTop: 10,
    color: colors.danger,
    fontSize: 12,
  },
  button: {
    marginTop: 14,
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.primary,
    overflow: 'hidden',
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: colors.text,
    fontWeight: '800',
    fontSize: 15,
  },
  linkButton: {
    marginTop: 10,
    height: 46,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  linkInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkText: {
    color: colors.text,
    fontWeight: '800',
    fontSize: 14,
  },
  footer: {
    marginTop: 18,
    textAlign: 'center',
    color: 'rgba(242,245,255,0.45)',
    fontSize: 12,
  },
  smsBox: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
});
