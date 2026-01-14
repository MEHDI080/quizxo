import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import type { RootStackParamList } from '../types/navigation';
import { colors } from '../theme/colors';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { addHistoryItem } from '../storage/historyStorage';
import { quizResultService } from '../firebase/firestoreService';
import { categories } from '../data/apiCategories';
import { makeId } from '../utils/format';
import { useAuth } from '../context/AuthContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Result'>;

export function ResultScreen({ navigation, route }: Props) {
  const { categoryId, score, total } = route.params;
  const { userName } = useAuth();

  const savedRef = useRef(false);

  const categoryTitle = useMemo(
    () => categories.find((c) => c.id === categoryId)?.title ?? 'Quiz',
    [categoryId]
  );

  useEffect(() => {
    if (savedRef.current) return;
    savedRef.current = true;

    const name = userName ?? 'User';

    addHistoryItem({
      id: makeId('result'),
      userName: name,
      categoryId,
      categoryTitle,
      score,
      total,
      correctAnswers: [],
      wrongAnswers: [],
      finishedAt: Date.now(),
      completedAt: new Date(),
    }).catch(() => {
      // ignore
    });

    // Sync with Firestore for Admin visibility
    quizResultService.createQuizResult({
      userName: name,
      categoryId,
      categoryTitle,
      score,
      total,
      percentage: total > 0 ? (score / total) * 100 : 0,
      timeSpent: 0, // Not tracked yet
      difficulty: 'medium', // Default
      completedAt: new Date()
    }).catch((err: any) => {
      console.error('Failed to sync result to Firestore:', err);
    });
  }, [categoryId, categoryTitle, score, total, userName]);

  const pop = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) });
    pop.value = withDelay(90, withSpring(1, { damping: 14, stiffness: 180 }));
  }, [opacity, pop]);

  const scoreAnim = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [{ scale: 0.9 + pop.value * 0.1 }],
    };
  });

  const message = useMemo(() => {
    if (score === total) return 'Parfait !';
    if (score >= 4) return 'Excellent !';
    if (score >= 3) return 'Bien joué !';
    if (score >= 2) return 'Pas mal.';
    return 'On recommence ?';
  }, [score, total]);

  return (
    <View style={styles.container}>
      <Text style={styles.kicker}>{categoryTitle}</Text>

      <Animated.View style={[styles.scoreCard, scoreAnim]}>
        <Text style={styles.big}>{`${score}/${total}`}</Text>
        <Text style={styles.message}>{message}</Text>
      </Animated.View>

      <AnimatedPressable
        onPress={() => navigation.popToTop()}
        style={styles.primaryButton}
      >
        <View style={styles.primaryInner}>
          <Text style={styles.primaryText}>Retour à l’accueil</Text>
        </View>
      </AnimatedPressable>

      <AnimatedPressable
        onPress={() => navigation.navigate('History')}
        style={styles.secondaryButton}
      >
        <View style={styles.secondaryInner}>
          <Text style={styles.secondaryText}>Voir l’historique</Text>
        </View>
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 70,
    alignItems: 'center',
  },
  kicker: {
    color: colors.textMuted,
    fontSize: 13,
    marginBottom: 12,
  },
  scoreCard: {
    width: '100%',
    paddingVertical: 22,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: 'center',
    marginBottom: 16,
  },
  big: {
    color: colors.text,
    fontSize: 56,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  message: {
    marginTop: 6,
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '700',
  },
  primaryButton: {
    width: '100%',
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.primary,
    overflow: 'hidden',
    marginTop: 6,
  },
  primaryInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    color: colors.text,
    fontWeight: '900',
    fontSize: 15,
  },
  secondaryButton: {
    width: '100%',
    height: 54,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
    marginTop: 10,
  },
  secondaryInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    color: colors.text,
    fontWeight: '800',
    fontSize: 15,
  },
});
