import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, StatusBar, Dimensions, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { RootStackParamList } from '../types/navigation';
import { quizResultService } from '../firebase/firestoreService';
import { Timestamp } from 'firebase/firestore';
import type { UserHistory } from '../types/admin';
import { formatDateTime } from '../utils/format';
import { colors } from '../theme/colors';
import { GlassCard } from '../components/GlassCard';
import { AnimatedText } from '../components/AnimatedText';

const { width: screenWidth } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'AdminHistory'>;

import { useFocusEffect } from '@react-navigation/native';

export function AdminHistoryScreen({ navigation }: Props) {
  const [history, setHistory] = useState<UserHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [filteredHistory, setFilteredHistory] = useState<UserHistory[]>([]);

  useFocusEffect(
    React.useCallback(() => {
      loadHistory();
    }, [])
  );

  useEffect(() => {
    if (selectedUser) {
      const filtered = history.filter(h => h.userName === selectedUser);
      setFilteredHistory(filtered);
    } else {
      setFilteredHistory(history);
    }
  }, [selectedUser, history]);

  const loadHistory = async () => {
    try {
      const historyData = await quizResultService.getAllUsersQuizHistory();
      
      // Ensure we have data
      if (!historyData || historyData.length === 0) {
        setHistory([]);
        setFilteredHistory([]);
        return;
      }

      const formattedHistory: UserHistory[] = historyData.map((h: any) => ({
        id: h.id,
        userName: h.userName || 'Utilisateur inconnu', // Fallback
        categoryId: h.categoryId,
        categoryTitle: h.categoryTitle || 'Catégorie inconnue', // Fallback
        score: h.score || 0,
        total: h.total || 0,
        percentage: h.percentage || 0,
        timeSpent: h.timeSpent || 0,
        difficulty: h.difficulty || 'medium',
        completedAt: h.completedAt instanceof Timestamp ? h.completedAt.toDate() : new Date(h.completedAt || Date.now())
      }));
      setHistory(formattedHistory);
      setFilteredHistory(formattedHistory);
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getUniqueUsers = () => {
    const users = [...new Set(history.map(h => h.userName))];
    return users.sort();
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return colors.success;
    if (percentage >= 60) return colors.warning;
    return colors.danger;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return colors.success;
      case 'medium': return colors.warning;
      case 'hard': return colors.danger;
      default: return colors.textMuted;
    }
  };

  const HistoryCard = ({ item }: { item: UserHistory }) => {
    const scoreColor = getScoreColor(item.percentage);
    const difficultyColor = getDifficultyColor(item.difficulty);

    return (
      <GlassCard variant="default" style={styles.historyCard}>
        <View style={styles.cardHeader}>
          <View style={styles.userInfo}>
            <View style={styles.userAvatar}>
              <Ionicons name="person" size={20} color={colors.text} />
            </View>
            <View style={styles.userDetails}>
              <AnimatedText 
                variant="default" 
                size="sm" 
                weight="semibold"
                style={styles.userName}
              >
                {item.userName}
              </AnimatedText>
              <Text style={styles.categoryName}>{item.categoryTitle}</Text>
            </View>
          </View>
          <View style={styles.scoreInfo}>
            <Text style={[styles.scoreText, { color: scoreColor }]}>
              {item.score}/{item.total}
            </Text>
            <Text style={[styles.percentageText, { color: scoreColor }]}>
              {item.percentage}%
            </Text>
          </View>
        </View>

        <View style={styles.cardStats}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Difficulté</Text>
            <View style={[styles.difficultyBadge, { backgroundColor: `${difficultyColor}20` }]}>
              <Text style={[styles.difficultyText, { color: difficultyColor }]}>
                {item.difficulty.toUpperCase()}
              </Text>
            </View>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Temps</Text>
            <Text style={styles.statValue}>
              {Math.round(item.timeSpent / 1000)}s
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Statut</Text>
            <View style={[styles.statusBadge, { backgroundColor: item.percentage >= 50 ? `${colors.success}20` : `${colors.danger}20` }]}>
              <Text style={[styles.statusText, { color: item.percentage >= 50 ? colors.success : colors.danger }]}>
                {item.percentage >= 50 ? 'RÉUSSI' : 'ÉCHOUÉ'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.dateText}>
            {formatDateTime(item.completedAt as unknown as number)}
          </Text>
          <TouchableOpacity
            style={styles.detailsButton}
            onPress={() => {
              // Could show detailed modal here
              Alert.alert('Détails', `Question: ${item.categoryTitle}\nScore: ${item.score}/${item.total}\nTemps: ${Math.round(item.timeSpent / 1000)}s`);
            }}
          >
            <Ionicons name="information-circle-outline" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </GlassCard>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bgTop} />
      
      {/* Background Gradient */}
      <LinearGradient
        colors={[colors.bgTop, colors.bgBottom]}
        style={styles.background}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <AnimatedText 
            variant="gradient" 
            size="lg" 
            weight="extrabold"
            style={styles.headerTitle}
          >
            Historique des Joueurs
          </AnimatedText>
          <View style={styles.headerRight} />
        </View>
      </View>

      {/* User Filter */}
      <View style={styles.filterContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.userFilter}
        >
          <TouchableOpacity
            style={[
              styles.userFilterItem,
              selectedUser === '' && styles.userFilterItemSelected
            ]}
            onPress={() => setSelectedUser('')}
          >
            <Text style={styles.userFilterText}>Tous</Text>
          </TouchableOpacity>
          {getUniqueUsers().map((userName) => (
            <TouchableOpacity
              key={userName}
              style={[
                styles.userFilterItem,
                selectedUser === userName && styles.userFilterItemSelected
              ]}
              onPress={() => setSelectedUser(userName)}
            >
              <Text style={styles.userFilterText}>{userName}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* History List */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Chargement...</Text>
          </View>
        ) : filteredHistory.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="time-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>
              {selectedUser ? `Aucun historique pour ${selectedUser}` : 'Aucun historique trouvé'}
            </Text>
          </View>
        ) : (
          filteredHistory.map((item) => (
            <HistoryCard key={item.id} item={item} />
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgTop,
  },
  background: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    flex: 1,
    textAlign: 'center',
  },
  headerRight: {
    width: 40,
  },
  filterContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  userFilter: {
    gap: 8,
  },
  userFilterItem: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  userFilterItemSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  userFilterText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
  },
  historyCard: {
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    marginBottom: 2,
  },
  categoryName: {
    fontSize: 14,
    color: colors.textMuted,
  },
  scoreInfo: {
    alignItems: 'flex-end',
  },
  scoreText: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  percentageText: {
    fontSize: 14,
    fontWeight: '600',
  },
  cardStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12,
    color: colors.textMuted,
    flex: 1,
  },
  detailsButton: {
    padding: 8,
    backgroundColor: `${colors.primary}20`,
    borderRadius: 8,
  },
});
