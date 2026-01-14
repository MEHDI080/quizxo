import React, { useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RootStackParamList } from '../types/navigation';
import { useAuth } from '../context/AuthContext';
// import { categories } from '../data/apiCategories';
import type { Category } from '../types/quiz';
import { colors } from '../theme/colors';
import { Navbar } from '../components/Navbar';
import { GlassCard } from '../components/GlassCard';
import { AnimatedText } from '../components/AnimatedText';
import { CategoryService } from '../services';
import { useIsFocused } from '@react-navigation/native';
import { UserService } from '../services/userService';

const { width: screenWidth } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const iconByKey: Record<Category['icon'], string> = {
  trophy: 'trophy-outline',
  school: 'school-outline',
  book: 'book-outline',
  globe: 'globe-outline',
  flask: 'flask-outline',
  film: 'film-outline',
  code: 'code-slash-outline',
  color: 'color-palette-outline',
};

const DashboardCard = React.memo(function DashboardCard({
  item,
  index,
  onPress,
}: {
  item: Category;
  index: number;
  onPress: () => void;
}) {
  const scale = useSharedValue(0.9);
  const opacity = useSharedValue(0);

  useEffect(() => {
    const delay = index * 100;
    setTimeout(() => {
      opacity.value = withTiming(1, { 
        duration: 600, 
        easing: Easing.bezier(0.25, 0.46, 0.45, 0.94)
      });
      scale.value = withTiming(1, { 
        duration: 600, 
        easing: Easing.bezier(0.34, 1.56, 0.64, 1)
      });
    }, delay);
  }, [index, opacity, scale]);

  const cardAnimStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const iconName = iconByKey[item.icon];
  const cardWidth = (screenWidth - 60) / 2;

  return (
    <Animated.View style={[cardAnimStyle, styles.cardContainer]}>
      <TouchableOpacity onPress={onPress}>
        <GlassCard
          variant="default"
          style={Object.assign({}, styles.card, { width: cardWidth })}
        >
          <View style={styles.cardContent}>
            <View style={styles.iconContainer}>
              <Ionicons name={iconName as any} size={32} color={colors.primary} />
            </View>
            <AnimatedText 
              variant="default" 
              size="md" 
              weight="semibold"
              style={styles.cardTitle}
            >
              {item.title}
            </AnimatedText>
            <Text style={styles.cardSubtext}>5 questions</Text>
          </View>
        </GlassCard>
      </TouchableOpacity>
    </Animated.View>
  );
});

const StatCard = React.memo(function StatCard({
  icon,
  title,
  value,
  color,
  delay,
}: {
  icon: string;
  title: string;
  value: string;
  color: string;
  delay: number;
}) {
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      opacity.value = withTiming(1, { 
        duration: 400, 
        easing: Easing.out(Easing.quad)
      });
      scale.value = withTiming(1, { 
        duration: 400, 
        easing: Easing.out(Easing.quad)
      });
    }, delay);
    
    return () => clearTimeout(timeout);
  }, [delay, opacity, scale]);

  const cardAnimStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[cardAnimStyle, styles.statCard]}>
      <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon as any} size={24} color={color} />
      </View>
      <View style={styles.statContent}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
    </Animated.View>
  );
});

export function DashboardScreen({ navigation }: Props) {
  const { userName, signOut } = useAuth();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();

  const [stats, setStats] = React.useState({
    totalQuizzes: 0,
    totalScore: 0,
    averageScore: 0
  });

  useEffect(() => {
    if (userName && isFocused) {
      loadStats();
    }
  }, [userName, isFocused]);

  const loadStats = async () => {
    if (!userName) return;
    try {
      const userStats = await UserService.getUserStats(userName);
      if (userStats) {
        setStats(userStats);
      }
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const scrollY = useSharedValue(0);
  const headerOpacity = useSharedValue(1);

  const handleScroll = (event: any) => {
    scrollY.value = event.nativeEvent.contentOffset.y;
    headerOpacity.value = Math.max(0.95, 1 - scrollY.value / 300);
  };

  const headerAnimStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
  }));

  const [firebaseStatus, setFirebaseStatus] = React.useState<'checking' | 'connected' | 'error'>('checking');

  useEffect(() => {
    checkFirebaseConnection();
  }, []);

  async function checkFirebaseConnection() {
    try {
      const cats = await CategoryService.getAllCategories();
      // If we get an array (even empty), connection is OK
      if (Array.isArray(cats)) {
        setFirebaseStatus('connected');
      } else {
        setFirebaseStatus('error');
      }
    } catch (e) {
      console.error('Firebase check failed:', e);
      setFirebaseStatus('error');
    }
  }

  // Optimisation: useMemo pour les données dynamiques
  const statsData = useMemo(() => {
    // Estimate percentage assuming 5 questions per quiz
    // If averageScore is raw (e.g. 3.5), percentage is (3.5 / 5) * 100
    const percentage = stats.totalQuizzes > 0 ? Math.round((stats.averageScore / 5) * 100) : 0;
    
    return [
    {
      icon: "game-controller-outline",
      title: "Quiz Joués",
      value: stats.totalQuizzes.toString(),
      color: colors.primary,
      delay: 100
    },
    {
      icon: "star-outline",
      title: "Score Moyen",
      value: `${percentage}%`,
      color: colors.success,
      delay: 200
    },
    {
      icon: "trophy-outline",
      title: "Score Total",
      value: stats.totalScore.toString(),
      color: colors.energy,
      delay: 300
    }
  ];}, [stats]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Professional Navbar */}
      <Animated.View style={[headerAnimStyle, styles.navbarContainer]}>
        <Navbar
          userName={userName || ''}
          onHistoryPress={() => navigation.navigate('History')}
          onSignOutPress={signOut}
          onLogoPress={() => navigation.navigate('Home')}
        />
      </Animated.View>

      {/* Dashboard Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        removeClippedSubviews={true}
      >
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <LinearGradient
            colors={[colors.primary, colors.primary2]}
            style={styles.welcomeCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.welcomeContent}>
              <AnimatedText 
                variant="gradient" 
                size="xl" 
                weight="extrabold"
                style={styles.welcomeTitle}
              >
                Bienvenue !
              </AnimatedText>
              <Text style={styles.welcomeSubtitle}>
                Prêt à tester tes connaissances ?
              </Text>
              
              {/* Firebase Status Indicator */}
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, opacity: 0.8 }}>
                <View style={{ 
                  width: 8, 
                  height: 8, 
                  borderRadius: 4, 
                  backgroundColor: firebaseStatus === 'connected' ? '#4ADE80' : firebaseStatus === 'error' ? '#EF4444' : '#FBBF24',
                  marginRight: 6
                }} />
                <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                  {firebaseStatus === 'connected' ? 'Serveur connecté' : firebaseStatus === 'error' ? 'Hors ligne' : 'Connexion...'}
                </Text>
              </View>
            </View>
            <View style={styles.welcomeDecoration}>
              <Ionicons name="trophy" size={60} color={`${colors.text}30`} />
            </View>
          </LinearGradient>
        </View>

        {/* Stats Section - Optimized */}
        <View style={styles.statsSection}>
          <AnimatedText 
            variant="default" 
            size="lg" 
            weight="semibold"
            style={styles.sectionTitle}
          >
            Tes Statistiques
          </AnimatedText>
          <View style={styles.statsGrid}>
            {statsData.map((stat, index) => (
              <StatCard
                key={stat.title}
                icon={stat.icon}
                title={stat.title}
                value={stat.value}
                color={stat.color}
                delay={stat.delay}
              />
            ))}
          </View>
        </View>

        {/* Quiz Access Button */}
        <View style={styles.quizAccessSection}>
          <TouchableOpacity 
            style={styles.quizAccessButton}
            onPress={() => navigation.navigate('QuizCategories')}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[colors.primary, colors.primary2]}
              style={styles.quizButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="play-circle" size={24} color={colors.text} />
              <Text style={styles.quizButtonText}>Accéder aux Quiz</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgTop,
  },
  navbarContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  scrollView: {
    flex: 1,
    marginTop: 120, // Espace pour la navbar avec paddingTop
  },
  scrollContent: {
    paddingBottom: 40,
  },
  welcomeSection: {
    paddingHorizontal: 20,
    marginTop: 0, // Plus besoin d'espace supplémentaire
    marginBottom: 24,
  },
  welcomeCard: {
    borderRadius: 20,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  welcomeContent: {
    flex: 1,
  },
  welcomeTitle: {
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: colors.textMuted,
    fontWeight: '500',
  },
  welcomeDecoration: {
    opacity: 0.6,
  },
  statsSection: {
    paddingHorizontal: 20,
    marginBottom: 32,
    marginTop: 16, // Espacement avant les statistiques
  },
  sectionTitle: {
    marginBottom: 20,
    textAlign: 'left',
  },
  statsGrid: {
    gap: 16,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  statContent: {
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  statItem: {
    flex: 1,
  },
  categoriesSection: {
    paddingHorizontal: 20,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardContainer: {
    width: (screenWidth - 60) / 2,
    marginBottom: 16,
  },
  card: {
    height: 140,
  },
  cardContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: `${colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    marginBottom: 4,
    textAlign: 'center',
  },
  cardSubtext: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '500',
  },
  quizAccessSection: {
    paddingHorizontal: 20,
    marginBottom: 32,
    marginTop: 24, // Espacement avant le bouton
  },
  quizAccessButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  quizButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 32,
    gap: 12,
  },
  quizButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
});
