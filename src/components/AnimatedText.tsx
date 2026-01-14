import React from 'react';
import { Text, StyleSheet, TextStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { colors } from '../theme/colors';

interface AnimatedTextProps {
  children: React.ReactNode;
  style?: TextStyle;
  variant?: 'default' | 'gradient' | 'glow' | 'neon';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  weight?: 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold';
  color?: string;
}

const sizeMap = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 24,
  '2xl': 32,
};

const weightMap: Record<string, TextStyle['fontWeight']> = {
  normal: '400',
  medium: '600',
  semibold: '700',
  bold: '800',
  extrabold: '900',
};

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  children,
  style,
  variant = 'default',
  size = 'md',
  weight = 'normal',
  color,
}) => {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.95);

  React.useEffect(() => {
    opacity.value = withTiming(1, { duration: 500, easing: Easing.bezier(0.25, 0.46, 0.45, 0.94) });
    scale.value = withTiming(1, { duration: 500, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const textColor = color || colors.text;
  const fontSize = sizeMap[size];
  const fontWeight = weightMap[weight];

  const baseStyle = [
    styles.text,
    { fontSize, fontWeight, color: textColor } as TextStyle,
    style,
  ];

  if (variant === 'gradient') {
    return (
      <Animated.View style={[animatedStyle, styles.container]}>
        <LinearGradient
          colors={[colors.primary, colors.primary2, colors.success]}
          style={styles.gradientText}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={[baseStyle, { color: 'transparent' }]}>
            {children}
          </Text>
        </LinearGradient>
      </Animated.View>
    );
  }

  if (variant === 'glow') {
    return (
      <Animated.View style={[animatedStyle, styles.container]}>
        <Text style={[
          baseStyle,
          styles.glowText,
          { textShadowColor: colors.primary, textShadowRadius: 8 }
        ]}>
          {children}
        </Text>
      </Animated.View>
    );
  }

  if (variant === 'neon') {
    return (
      <Animated.View style={[animatedStyle, styles.container]}>
        <Text style={[
          baseStyle,
          styles.neonText,
          {
            textShadowColor: colors.primary,
            textShadowOffset: { width: 0, height: 0 },
            textShadowRadius: 10,
          }
        ]}>
          {children}
        </Text>
      </Animated.View>
    );
  }

  return (
    <Animated.Text style={[baseStyle, animatedStyle]}>
      {children}
    </Animated.Text>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
  },
  text: {
    textAlign: 'center',
  },
  gradientText: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  glowText: {
    textShadowOffset: { width: 0, height: 2 },
  },
  neonText: {},
});
