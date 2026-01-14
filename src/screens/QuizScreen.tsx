import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  Easing,
  interpolateColor,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../types/navigation';
import { fetchQuestions } from '../services/quizApi';
import { QuestionService } from '../services/questionService';
import type { QuizQuestion } from '../types/quiz';
import { colors } from '../theme/colors';
import { AnimatedPressable } from '../components/AnimatedPressable';

type Props = NativeStackScreenProps<RootStackParamList, 'Quiz'>;

const ChoiceButton = React.memo(function ChoiceButton({
  label,
  disabled,
  stateValue,
  onPress,
}: {
  label: string;
  disabled: boolean;
  stateValue: 0 | 1 | 2;
  onPress: () => void;
}) {
  const state = useSharedValue<0 | 1 | 2>(0);

  useEffect(() => {
    state.value = withTiming(stateValue, { duration: 240 });
  }, [state, stateValue]);

  const choiceAnim = useAnimatedStyle(() => {
    const bg = interpolateColor(
      state.value,
      [0, 1, 2],
      [
        'rgba(255,255,255,0.06)',
        'rgba(34,197,94,0.22)',
        'rgba(251,113,133,0.22)',
      ]
    );
    const br = interpolateColor(
      state.value,
      [0, 1, 2],
      ['rgba(255,255,255,0.12)', colors.success, colors.danger]
    );
    return {
      backgroundColor: bg,
      borderColor: br,
    };
  });

  return (
    <AnimatedPressable onPress={onPress} disabled={disabled} style={styles.choice}>
      <Animated.View style={[styles.choiceInner, choiceAnim]}>
        <Text style={styles.choiceText}>{label}</Text>
      </Animated.View>
    </AnimatedPressable>
  );
});

export function QuizScreen({ navigation, route }: Props) {
  const { categoryId, categoryName } = route.params as { categoryId: string, categoryName?: string };

  // const category = useMemo(
  //   () => categories.find((c) => c.id === categoryId),
  //   [categoryId]
  // );

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);

  const q = quizQuestions[index] as QuizQuestion | undefined;
  const total = quizQuestions.length;

  // Charger les questions depuis Firebase, avec fallback API
  useEffect(() => {
    const loadQuestions = async () => {
      try {
        setIsLoading(true);
        const storedQuestions = await QuestionService.getQuestionsForQuiz(categoryId, 50);

        if (storedQuestions && storedQuestions.length > 0) {
          const formattedFromDb: QuizQuestion[] = storedQuestions.map((q: any) => ({
            id: q.id,
            question: q.question,
            options: (q.options || []).filter((o: string) => o !== ''),
            correctAnswer: q.correctAnswer,
            category: categoryName || q.category || 'Quiz',
            difficulty: q.difficulty || 'medium',
            type: q.type || 'multiple',
          }));
          setQuizQuestions(formattedFromDb);
          return;
        }

        const numericId = parseInt(categoryId, 10);
        const apiCategoryId = Number.isNaN(numericId) ? 9 : numericId;
        const apiQuestions = await fetchQuestions(apiCategoryId, 10);

        if (!apiQuestions || apiQuestions.length === 0) {
          Alert.alert('Info', 'Aucune question disponible dans cette catégorie.');
          navigation.goBack();
          return;
        }

        const formattedFromApi: QuizQuestion[] = apiQuestions.map((q) => ({
          id: q.id,
          question: q.question,
          options: q.options.filter((o) => o !== ''),
          correctAnswer: q.correctAnswer,
          category: categoryName || q.category,
          difficulty: q.difficulty,
          type: q.type,
        }));

        const categoryKey = categoryId.toString();
        const savePromises = formattedFromApi.map((q) =>
          QuestionService.createQuestion({
            categoryId: categoryKey,
            question: q.question,
            options: q.options,
            correctAnswer: q.correctAnswer,
            difficulty: q.difficulty,
            type: q.type,
          }).catch(() => null)
        );
        Promise.allSettled(savePromises).catch(() => {});

        setQuizQuestions(formattedFromApi);
      } catch (error) {
        console.error('Erreur lors du chargement des questions:', error);
        Alert.alert('Erreur', 'Impossible de charger les questions. Veuillez réessayer.');
        navigation.goBack();
      } finally {
        setIsLoading(false);
      }
    };
    loadQuestions();
  }, [categoryId, navigation, categoryName]);

  const enter = useSharedValue(0);
  useEffect(() => {
    enter.value = 0;
    enter.value = withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) });
  }, [enter, index]);

  const enterAnim = useAnimatedStyle(() => {
    return {
      opacity: enter.value,
      transform: [{ translateY: (1 - enter.value) * 10 }],
    };
  });

  const progress = useMemo(() => {
    if (total === 0) return 0;
    return (index + 1) / total;
  }, [index, total]);

  const bar = useSharedValue(0);
  useEffect(() => {
    bar.value = withTiming(progress, { duration: 380, easing: Easing.out(Easing.cubic) });
  }, [bar, progress]);

  const barAnim = useAnimatedStyle(() => {
    return {
      width: `${Math.round(bar.value * 100)}%`,
    };
  });

  function goNext() {
    if (index + 1 >= total) {
      navigation.replace('Result', {
        categoryId,
        score: scoreRef.current,
        total,
      });
      return;
    }
    setIndex((v) => v + 1);
    setSelected(null);
  }

  function onPick(choiceIndex: number) {
    if (!q) return;
    if (selected !== null) return;

    setSelected(choiceIndex);
    const isCorrect = choiceIndex === q.options.indexOf(q.correctAnswer);
    if (isCorrect) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
    }

    enter.value = withDelay(
      450,
      withTiming(0, { duration: 220 }, (finished) => {
        if (finished) runOnJS(goNext)();
      })
    );
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Chargement des questions...</Text>
      </View>
    );
  }

  if (!q) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Aucune question</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.kicker}>{categoryName ?? 'Quiz'}</Text>
        <Text style={styles.liveScore}>{`${score}/${total}`}</Text>
      </View>

      <View style={styles.progressWrap}>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, barAnim]} />
        </View>
        <Text style={styles.progressText}>{`Question ${index + 1}/${total}`}</Text>
      </View>

      <Animated.View style={[styles.card, enterAnim]}>
        <Text style={styles.question}>{q.question}</Text>

        <View style={styles.choices}>
          {q.options.map((c: string, i: number) => {
            const isSelected = selected === i;
            const showState = selected !== null;
            const isCorrect = i === q.options.indexOf(q.correctAnswer);

            let stateValue: 0 | 1 | 2 = 0;
            if (showState && isCorrect) stateValue = 1;
            else if (showState && isSelected && !isCorrect) stateValue = 2;

            return (
              <ChoiceButton
                key={String(i)}
                label={c}
                disabled={selected !== null}
                stateValue={stateValue}
                onPress={() => onPick(i)}
              />
            );
          })}
        </View>

        <Text style={styles.hint}>Choisis une réponse</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 64,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bgTop,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textMuted,
    fontWeight: '500',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  kicker: {
    color: colors.textMuted,
    fontSize: 13,
  },
  liveScore: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  progressWrap: {
    marginBottom: 14,
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary2,
  },
  progressText: {
    marginTop: 8,
    color: colors.textMuted,
    fontSize: 12,
  },
  card: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  question: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 24,
    marginBottom: 14,
  },
  choices: {
    gap: 10,
  },
  choice: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  choiceInner: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  choiceText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  hint: {
    marginTop: 14,
    color: 'rgba(242,245,255,0.55)',
    fontSize: 12,
  },
});
