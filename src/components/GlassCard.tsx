import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { colors } from '../theme/colors';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'default' | 'glow' | 'gradient';
  padding?: number;
  borderRadius?: number;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  variant = 'default',
  padding = 20,
  borderRadius = 20,
}) => {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.95);

  React.useEffect(() => {
    opacity.value = withTiming(1, { duration: 600, easing: Easing.bezier(0.25, 0.46, 0.45, 0.94) });
    scale.value = withTiming(1, { duration: 600, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  if (variant === 'gradient') {
    return (
      <Animated.View style={[styles.container, animatedStyle, style]}>
        <LinearGradient
          colors={[colors.card, `${colors.card}88`, 'transparent']}
          style={[styles.gradientCard, { padding, borderRadius }]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {children}
        </LinearGradient>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[
      styles.container,
      animatedStyle,
      styles.glassCard,
      { padding, borderRadius, borderWidth: 1, borderColor: colors.cardBorder },
      style
    ]}>
      {variant === 'glow' && (
        <View style={[styles.glowEffect, { borderRadius }]} />
      )}
      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  glassCard: {
    backgroundColor: colors.card,
  },
  gradientCard: {
    position: 'relative' as const,
  },
  glowEffect: {
    position: 'absolute' as const,
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    backgroundColor: colors.primary,
    opacity: 0.2,
    zIndex: -1,
  },
});
