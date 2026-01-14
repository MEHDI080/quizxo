import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View, TouchableOpacity, StatusBar } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { getHistory } from '../storage/historyStorage';
import type { QuizResult } from '../types/quiz';
import { formatDateTime } from '../utils/format';
import { GlassCard } from '../components/GlassCard';
import { AnimatedText } from '../components/AnimatedText';
import { categories } from '../data/apiCategories';

export function HistoryScreen() {
  const [items, setItems] = useState<QuizResult[]>([]);

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      (async () => {
        const history = await getHistory();
        if (mounted) setItems(history);
      })();
      return () => {
        mounted = false;
      };
    }, [])
  );

  const renderHistoryItem = ({ item }: { item: QuizResult }) => {
    // Validation robuste des données
    const score = typeof item.score === 'number' ? item.score : 0;
    const total = typeof item.total === 'number' ? item.total : 1;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const scoreColor = percentage >= 80 ? colors.success : 
                     percentage >= 60 ? colors.warning : 
                     colors.danger;

    // Validation de la date
    const dateValue = (item as any).completedAt ?? (item as any).finishedAt;
    let formattedDate = 'Date inconnue';
    
    if (dateValue) {
      if (typeof dateValue === 'number') {
        formattedDate = formatDateTime(dateValue);
      } else if (dateValue instanceof Date) {
        formattedDate = formatDateTime(dateValue.getTime());
      } else if (typeof dateValue === 'string') {
        const parsed = Date.parse(dateValue);
        if (!isNaN(parsed)) {
          formattedDate = formatDateTime(parsed);
        }
      }
    }

    return (
      <GlassCard variant="default" style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.categoryInfo}>
            <AnimatedText 
              variant="default" 
              size="md" 
              weight="semibold"
              style={styles.categoryTitle}
            >
              {categories.find(c => c.id === item.categoryId)?.title || 'Quiz'}
            </AnimatedText>
            <Text style={styles.dateText}>{formattedDate}</Text>
          </View>
          <View style={[styles.scoreContainer, { backgroundColor: `${scoreColor}20` }]}>
            <Text style={[styles.scoreText, { color: scoreColor }]}>
              {score}/{total}
            </Text>
            <Text style={[styles.percentageText, { color: scoreColor }]}>
              {percentage}%
            </Text>
          </View>
        </View>
        
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="checkmark-circle" size={16} color={colors.success} />
            <Text style={styles.statText}>
              {score} correct
            </Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="close-circle" size={16} color={colors.danger} />
            <Text style={styles.statText}>
              {Math.max(0, total - score)} incorrect
            </Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="time-outline" size={16} color={colors.textMuted} />
            <Text style={styles.statText}>
              {typeof item.timeSpent === 'number' ? Math.round(item.timeSpent / 1000) + 's' : 'N/A'}
            </Text>
          </View>
        </View>
      </GlassCard>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bgTop} />
      
      {/* Header */}
      <View style={styles.header}>
        <LinearGradient
          colors={[colors.primary, colors.primary2]}
          style={styles.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.headerContent}>
            <Ionicons name="time-outline" size={24} color={colors.text} />
            <AnimatedText 
              variant="gradient" 
              size="xl" 
              weight="extrabold"
              style={styles.headerTitle}
            >
              Historique des Quiz
            </AnimatedText>
          </View>
        </LinearGradient>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {items.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="time-outline" size={48} color={colors.textMuted} />
            </View>
            <AnimatedText 
              variant="default" 
              size="lg" 
              weight="semibold"
              style={styles.emptyTitle}
            >
              Aucun historique
            </AnimatedText>
            <Text style={styles.emptySub}>
              Joue un quiz pour enregistrer ton score.
            </Text>
          </View>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item, index) => `${item.categoryId}-${index}`}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={renderHistoryItem}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgTop,
  },
  header: {
    paddingTop: 50, // Pour la barre de statut
  },
  headerGradient: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  listContent: {
    paddingBottom: 40,
  },
  card: {
    marginBottom: 16,
    borderRadius: 20,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  categoryInfo: {
    flex: 1,
    marginRight: 16,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  scoreContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 80,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: '800',
  },
  percentageText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  statText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '500',
  },
  separator: {
    height: 1,
    backgroundColor: colors.cardBorder,
    marginVertical: 8,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
