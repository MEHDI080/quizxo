import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity, ActivityIndicator } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../types/navigation';
import type { Category } from '../types/quiz';
import { colors } from '../theme/colors';
import { GlassCard } from '../components/GlassCard';
import { AnimatedText } from '../components/AnimatedText';
import { categories as apiCategories } from '../data/apiCategories';
import { CategoryService } from '../services/categoryService';

const { width: screenWidth } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'QuizCategories'>;

const CategoryCard = React.memo(function CategoryCard({
  item,
  index,
  onPress,
  isLoading,
}: {
  item: Category;
  index: number;
  onPress: () => void;
  isLoading: boolean;
}) {
  const scale = useSharedValue(0.9);
  const opacity = useSharedValue(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      opacity.value = withTiming(1, { 
        duration: 300, 
        easing: Easing.out(Easing.quad)
      });
      scale.value = withTiming(1, { 
        duration: 300, 
        easing: Easing.out(Easing.quad)
      });
    }, index * 50);
    
    return () => clearTimeout(timeout);
  }, [index, opacity, scale]);

  const cardAnimStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const iconName = item.icon;
  const cardWidth = (screenWidth - 60) / 2;

  return (
    <Animated.View style={[cardAnimStyle, styles.cardContainer]}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.8} disabled={isLoading}>
        <GlassCard
          variant="default"
          style={Object.assign({}, styles.card, { width: cardWidth, borderColor: item.color + '30' })}
        >
          <View style={styles.cardContent}>
            <View style={[styles.iconContainer, { backgroundColor: `${item.color}20` }]}>
              <Ionicons name={iconName as any} size={32} color={item.color} />
            </View>
            <AnimatedText 
              variant="default" 
              size="md" 
              weight="semibold"
              style={styles.cardTitle}
            >
              {item.title}
            </AnimatedText>
            <Text style={styles.cardSubtext} numberOfLines={2}>
              {item.description || 'Questions variées'}
            </Text>
            {isLoading && (
              <ActivityIndicator size="small" color={item.color} style={styles.loader} />
            )}
          </View>
        </GlassCard>
      </TouchableOpacity>
    </Animated.View>
  );
});

export function QuizCategoriesScreen({ navigation }: Props) {
  const scrollY = useSharedValue(0);
  const headerOpacity = useSharedValue(1);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingCategory, setLoadingCategory] = useState<string | null>(null);
  const [categoriesData, setCategoriesData] = useState<Category[]>([]);

  const handleScroll = (event: any) => {
    scrollY.value = event.nativeEvent.contentOffset.y;
    headerOpacity.value = Math.max(0.95, 1 - scrollY.value / 300);
  };

  const headerAnimStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
  }));

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await CategoryService.getAllCategories();
        if (Array.isArray(data) && data.length > 0) {
          const mapped: Category[] = (data as any[]).map((c) => ({
            id: c.id,
            title: c.title || 'Catégorie',
            icon: c.icon || 'help-circle',
            color: c.color || colors.primary,
            description: c.description || '',
          }));
          setCategoriesData(mapped);
        } else {
          const fallback = (apiCategories as unknown as Category[]).map((c) => ({
            id: c.id,
            title: c.title,
            icon: c.icon,
            color: c.color,
            description: c.description,
          }));
          setCategoriesData(fallback);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des catégories Firebase:', error);
        const fallback = (apiCategories as unknown as Category[]).map((c) => ({
          id: c.id,
          title: c.title,
          icon: c.icon,
          color: c.color,
          description: c.description,
        }));
        setCategoriesData(fallback);
      } finally {
        setIsLoading(false);
      }
    };

    loadCategories();
  }, []);

  const handleCategoryPress = async (category: Category) => {
    try {
      setLoadingCategory(category.id);
      navigation.navigate('Quiz', { categoryId: category.id, categoryName: category.title });
    } catch (error) {
      console.error('Erreur lors du chargement des questions:', error);
      navigation.navigate('Quiz', { categoryId: category.id, categoryName: category.title });
    } finally {
      setLoadingCategory(null);
    }
  };

  const renderCategories = () => {
    return categoriesData.map((category, index) => (
      <View key={category.id} style={styles.cardContainer}>
        <CategoryCard
          item={category}
          index={index}
          onPress={() => handleCategoryPress(category)}
          isLoading={loadingCategory === category.id}
        />
      </View>
    ));
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <Animated.View style={[headerAnimStyle, styles.header]}>
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <AnimatedText 
              variant="default" 
              size="xl" 
              weight="extrabold"
              style={styles.headerTitle}
            >
              Catégories de Quiz
            </AnimatedText>
            <Text style={styles.headerSubtitle}>
              {categoriesData.length} catégories disponibles
            </Text>
          </View>
        </View>
      </Animated.View>

      {/* Categories Grid */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        removeClippedSubviews={true}
      >
        {isLoading ? (
          <ActivityIndicator color={colors.primary} size="large" style={{ marginTop: 40 }} />
        ) : categoriesData.length === 0 ? (
          <View style={{ marginTop: 40, alignItems: 'center' }}>
            <Text style={{ color: colors.textMuted, fontSize: 16 }}>
              Aucune catégorie disponible pour le moment.
            </Text>
          </View>
        ) : (
          <View style={styles.categoriesGrid}>{renderCategories()}</View>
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
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 50, // Pour la barre de statut
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${colors.primary}20`,
    marginRight: 16,
  },
  titleContainer: {
    flex: 1,
  },
  headerTitle: {
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
    marginTop: 120, // Espace pour le header
  },
  scrollContent: {
    paddingBottom: 40,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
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
    textAlign: 'center',
  },
  loader: {
    marginTop: 8,
  },
});
