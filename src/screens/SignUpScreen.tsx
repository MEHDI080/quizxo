import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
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

type Props = NativeStackScreenProps<RootStackParamList, 'SignUp'>;

export function SignUpScreen({ navigation }: Props) {
  const { signUp } = useAuth();

  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const opacity = useSharedValue(0);
  const translateY = useSharedValue(14);
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.5);

  useEffect(() => {
    // Animation rapide et fluide pour le logo
    logoOpacity.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) });
    logoScale.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.back(1.2)) });
    
    // Animation de la carte
    opacity.value = withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) });
    translateY.value = withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) });
  }, [opacity, translateY, logoOpacity, logoScale]);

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
    return userName.trim().length >= 2 && password.length >= 4 && confirmPassword.length >= 4;
  }, [userName, password, confirmPassword]);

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
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await signUp(trimmed, password);
    } catch (e: any) {
      setError(e?.message ?? 'Erreur');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.select({ ios: 'padding', android: undefined })}
    >
      <Animated.View style={[styles.hero, logoAnim]}>
        <Logo size={80} animated={false} />
        <Text style={styles.title}>Créer un compte</Text>
        <Text style={styles.subtitle}>Username + mot de passe</Text>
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
          placeholder="Min 4 caractères"
          placeholderTextColor="rgba(242,245,255,0.45)"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
          style={styles.input}
        />

        <Text style={[styles.label, styles.mt12]}>Confirmer le mot de passe</Text>
        <TextInput
          value={confirmPassword}
          onChangeText={(t) => {
            setConfirmPassword(t);
            if (error) setError(null);
          }}
          placeholder="Répéter le mot de passe"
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
              <Text style={styles.buttonText}>S’inscrire</Text>
            )}
          </View>
        </AnimatedPressable>

        <AnimatedPressable
          onPress={() => navigation.replace('Login')}
          style={styles.linkButton}
        >
          <View style={styles.linkInner}>
            <Text style={styles.linkText}>J’ai déjà un compte</Text>
          </View>
        </AnimatedPressable>
      </Animated.View>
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
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -0.5,
    marginTop: 16,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 13,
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
});
