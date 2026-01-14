import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, StatusBar, Dimensions, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { RootStackParamList } from '../types/navigation';
import { getAdminStats } from '../storage/adminStorage';
import type { AdminStats } from '../types/admin';
import { colors } from '../theme/colors';
import { GlassCard } from '../components/GlassCard';
import { AnimatedText } from '../components/AnimatedText';
import { UserService, CategoryService, QuestionService } from '../services';
import { RefreshControl } from 'react-native';
import { useAuth } from '../context/AuthContext';

const { width: screenWidth } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'AdminDashboard'>;

import { useFocusEffect } from '@react-navigation/native';

export function AdminDashboardScreen({ navigation }: Props) {
  const { signOut } = useAuth();
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalCategories: 0,
    totalQuestions: 0,
    totalQuizzesPlayed: 0,
    averageScore: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadStats();
    }, [])
  );

  const handleLogout = async () => {
    try {
      await signOut();
      // Navigation will be handled automatically by AppNavigator reacting to auth state
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback if needed, but signOut swallows errors usually
    }
  };

  const loadStats = async () => {
    try {
      // Load real data from Firebase Services
      const [users, categories, questions] = await Promise.all([
        UserService.getAllUsers(),
        CategoryService.getAllCategories(),
        QuestionService.getAllQuestions()
      ]);

      const totalUsers = users.length;
      const activeUsers = users.filter((u: any) => u.isActive !== false).length;
      const totalCategories = categories.length;
      const totalQuestions = questions.length;
      
      // Calculate quiz stats from users
      const totalQuizzesPlayed = users.reduce((acc: number, user: any) => acc + (user.totalQuizzes || 0), 0);
      const totalScoreSum = users.reduce((acc: number, user: any) => acc + (user.totalScore || 0), 0);
      const averageScore = totalQuizzesPlayed > 0 ? Math.round(totalScoreSum / totalQuizzesPlayed) : 0;

      setStats({
        totalUsers,
        activeUsers,
        totalCategories,
        totalQuestions,
        totalQuizzesPlayed,
        averageScore
      });
    } catch (error) {
      console.error('Failed to load admin stats:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadStats();
  };

  const menuItems = [
    {
      id: 'users',
      title: 'Gestion des Utilisateurs',
      icon: 'people-outline',
      color: colors.primary,
      count: stats.totalUsers,
      screen: 'UserManagement' as const,
      description: 'Ajouter, modifier, supprimer des utilisateurs'
    },
    {
      id: 'categories',
      title: 'Gestion des Catégories',
      icon: 'grid-outline',
      color: colors.success,
      count: stats.totalCategories,
      screen: 'CategoryManagement' as const,
      description: 'Gérer les catégories de quiz'
    },
    {
      id: 'questions',
      title: 'Gestion des Questions',
      icon: 'help-circle-outline',
      color: colors.warning,
      count: stats.totalQuestions,
      screen: 'QuestionManagement' as const,
      description: 'Créer et modifier les questions'
    },
    {
      id: 'history',
      title: 'Historique des Joueurs',
      icon: 'time-outline',
      color: '#E74C3C',
      count: stats.totalQuizzesPlayed,
      screen: 'AdminHistory' as const,
      description: 'Voir l\'historique complet des joueurs'
    }
  ];

  const StatCard = ({ item, index }: { item: any; index: number }) => {
    return (
      <TouchableOpacity
        style={styles.statCard}
        onPress={() => navigation.navigate(item.screen)}
        activeOpacity={0.8}
      >
        <GlassCard variant="default" style={styles.statCardInner}>
          <View style={styles.statHeader}>
            <View style={[styles.statIconContainer, { backgroundColor: `${item.color}20` }]}>
              <Ionicons name={item.icon} size={28} color={item.color} />
            </View>
            <View style={styles.statCount}>
              <AnimatedText 
                variant="default" 
                size="xl" 
                weight="extrabold"
                style={[styles.statCountText, { color: item.color }] as any}
              >
                {isLoading ? '...' : item.count}
              </AnimatedText>
            </View>
          </View>
          <View style={styles.statContent}>
            <AnimatedText 
              variant="default" 
              size="md" 
              weight="semibold"
              style={styles.statTitle}
            >
              {item.title}
            </AnimatedText>
            <Text style={styles.statDescription}>
              {item.description}
            </Text>
          </View>
          <View style={styles.statArrow}>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </View>
        </GlassCard>
      </TouchableOpacity>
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
          <View style={styles.headerLeft}>
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <Ionicons name="log-out-outline" size={20} color={colors.danger} />
            </TouchableOpacity>
          </View>
          <View style={styles.headerCenter}>
            <Ionicons name="shield-checkmark" size={24} color={colors.primary} />
            <AnimatedText 
              variant="gradient" 
              size="lg" 
              weight="extrabold"
              style={styles.headerTitle}
            >
              Administration
            </AnimatedText>
          </View>
          <View style={styles.headerRight} />
        </View>
      </View>

      {/* Stats Overview */}
      <View style={styles.statsOverview}>
        <GlassCard variant="default" style={styles.statsCard}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <AnimatedText 
                variant="default" 
                size="lg" 
                weight="extrabold"
                style={styles.statsNumber}
              >
                {isLoading ? '...' : stats.totalUsers}
              </AnimatedText>
              <Text style={styles.statsLabel}>Utilisateurs</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <AnimatedText 
                variant="default" 
                size="lg" 
                weight="extrabold"
                style={styles.statsNumber}
              >
                {isLoading ? '...' : stats.totalQuizzesPlayed}
              </AnimatedText>
              <Text style={styles.statsLabel}>Quiz Joués</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <AnimatedText 
                variant="default" 
                size="lg" 
                weight="extrabold"
                style={styles.statsNumber}
              >
                {isLoading ? '...' : stats.averageScore}%
              </AnimatedText>
              <Text style={styles.statsLabel}>Score Moyen</Text>
            </View>
          </View>
        </GlassCard>
      </View>

      {/* Menu Items */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {menuItems.map((item, index) => (
          <StatCard key={item.id} item={item} index={index} />
        ))}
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
  headerLeft: {
    flex: 1,
    alignItems: 'flex-start',
  },
  headerCenter: {
    flex: 2,
    alignItems: 'center',
    gap: 8,
  },
  headerRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  logoutButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: `${colors.danger}20`,
  },
  headerTitle: {
    fontSize: 20,
    textAlign: 'center',
  },
  statsOverview: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  statsCard: {
    padding: 20,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.cardBorder,
  },
  statsNumber: {
    fontSize: 24,
    color: colors.primary,
    marginBottom: 4,
  },
  statsLabel: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 16,
  },
  statCard: {
    marginBottom: 16,
  },
  statCardInner: {
    padding: 20,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  statCount: {
    flex: 1,
    alignItems: 'flex-end',
  },
  statCountText: {
    fontSize: 20,
  },
  statContent: {
    marginBottom: 12,
  },
  statTitle: {
    fontSize: 16,
    marginBottom: 4,
  },
  statDescription: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 18,
  },
  statArrow: {
    position: 'absolute',
    right: 20,
    top: 20,
  },
});
