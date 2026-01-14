import React, { useCallback, useEffect } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../types/navigation';
import { useAuth } from '../context/AuthContext';
import { categories } from '../data/categories';
import type { Category } from '../types/quiz';
import { colors } from '../theme/colors';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { Logo } from '../components/Logo';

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

const CategoryTile = React.memo(function CategoryTile({
  item,
  index,
  onPress,
}: {
  item: Category;
  index: number;
  onPress: () => void;
}) {
  const delay = 100 * index;
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);
  const scale = useSharedValue(0.9);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 600, easing: Easing.bezier(0.25, 0.46, 0.45, 0.94) }));
    translateY.value = withDelay(delay, withTiming(0, { duration: 600, easing: Easing.bezier(0.25, 0.46, 0.45, 0.94) }));
    scale.value = withDelay(delay, withTiming(1, { duration: 600, easing: Easing.bezier(0.25, 0.46, 0.45, 0.94) }));
  }, [delay, opacity, translateY, scale]);

  const itemAnim = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      { scale: scale.value }
    ],
  }));

  const iconName = iconByKey[item.icon];
  const categoryColor = colors.categories[item.icon as keyof typeof colors.categories] || colors.primary;

  return (
    <Animated.View style={[styles.tileWrap, itemAnim]}>
      <AnimatedPressable 
        onPress={onPress} 
        style={styles.tile}
        variant="lift"
      >
        {/* Gradient background for card */}
        <LinearGradient
          colors={[categoryColor, `${categoryColor}88`, 'transparent']}
          style={styles.tileGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        
        <View style={styles.tileContent}>
          <View style={styles.tileTop}>
            <View style={[styles.iconBubble, { backgroundColor: `${categoryColor}33`, borderColor: categoryColor }]}>
              <Ionicons name={iconName as any} size={24} color={colors.text} />
            </View>
          </View>
          
          <View style={styles.tileText}>
            <Text style={styles.tileTitle}>{item.title}</Text>
            <Text style={styles.tileSub}>5 questions</Text>
          </View>
          
          {/* Decorative elements */}
          <View style={[styles.tileAccent, { backgroundColor: categoryColor }]} />
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
});

export function HomeScreen({ navigation }: Props) {
  const { userName, signOut } = useAuth();

  const headerOpacity = useSharedValue(0);
  const headerTranslateY = useSharedValue(-20);
  const logoScale = useSharedValue(0.8);

  useEffect(() => {
    headerOpacity.value = withTiming(1, { duration: 800, easing: Easing.bezier(0.25, 0.46, 0.45, 0.94) });
    headerTranslateY.value = withTiming(0, { duration: 800, easing: Easing.bezier(0.25, 0.46, 0.45, 0.94) });
    logoScale.value = withTiming(1, { duration: 1000, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
  }, [headerOpacity, headerTranslateY, logoScale]);

  const headerAnim = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [
      { translateY: headerTranslateY.value }
    ],
  }));

  const logoAnim = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));

  return (
    <View style={styles.container}>
      {/* Animated header with logo */}
      <Animated.View style={[styles.header, headerAnim]}>
        <View style={styles.headerLeft}>
          <Animated.View style={[styles.logoContainer, logoAnim]}>
            <Logo size={40} variant="pulse" animated={false} />
          </Animated.View>
          <View style={styles.greeting}>
            <Text style={styles.hello}>👋 Bonjour</Text>
            <Text style={styles.name}>{userName ?? ''}</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <AnimatedPressable
            onPress={() => navigation.navigate('History')}
            style={[styles.iconButton, styles.historyButton]}
            variant="glow"
          >
            <Ionicons name="time-outline" size={20} color={colors.text} />
          </AnimatedPressable>

          <AnimatedPressable 
            onPress={() => signOut()} 
            style={[styles.iconButton, styles.signOutButton]}
            variant="glow"
          >
            <Ionicons name="log-out-outline" size={20} color={colors.text} />
          </AnimatedPressable>
        </View>
      </Animated.View>

      {/* Categories list */}
      <View style={styles.categoriesContainer}>
        <Text style={styles.sectionTitle}>🎯 Choisis une catégorie</Text>
        
        <FlatList
          data={categories}
          keyExtractor={useCallback((item: Category) => item.id, [])}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          renderItem={useCallback(
            ({ item, index }: { item: Category; index: number }) => (
              <CategoryTile
                item={item}
                index={index}
                onPress={() => navigation.navigate('Quiz', { categoryId: item.id })}
              />
            ),
            [navigation]
          )}
          removeClippedSubviews
          maxToRenderPerBatch={8}
          windowSize={10}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 64,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: {
    flex: 1,
  },
  hello: {
    color: colors.textMuted,
    fontSize: 16,
    fontWeight: '600',
  },
  name: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
    marginTop: 4,
    textShadowColor: colors.shadow,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    height: 48,
    width: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  historyButton: {
    backgroundColor: `${colors.success}22`,
    borderColor: colors.success,
  },
  signOutButton: {
    backgroundColor: `${colors.danger}22`,
    borderColor: colors.danger,
  },
  categoriesContainer: {
    flex: 1,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 20,
    textAlign: 'center',
    textShadowColor: colors.shadow,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  listContent: {
    paddingBottom: 20,
  },
  row: {
    gap: 16,
    marginBottom: 16,
  },
  tileWrap: {
    flex: 1,
  },
  tile: {
    flex: 1,
    minHeight: 160,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    overflow: 'hidden',
    position: 'relative',
  },
  tileGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.8,
  },
  tileContent: {
    flex: 1,
    padding: 20,
    position: 'relative',
    zIndex: 2,
  },
  tileTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconBubble: {
    height: 48,
    width: 48,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    shadowOpacity: 0.3,
  },
  tileText: {
    flex: 1,
  },
  tileTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 4,
    textShadowColor: colors.shadow,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  tileSub: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
  tileAccent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    opacity: 0.6,
  },
});
