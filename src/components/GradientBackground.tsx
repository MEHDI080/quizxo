import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { colors } from '../theme/colors';

interface GradientBackgroundProps {
  children: React.ReactNode;
  variant?: 'default' | 'sunset' | 'energy' | 'mystical';
  animated?: boolean;
}

export function GradientBackground({ 
  children, 
  variant = 'default', 
  animated = true 
}: GradientBackgroundProps) {
  const gradientColors = {
    default: [colors.bgTop, colors.bgBottom, colors.bgAccent] as const,
    sunset: [colors.bgTopSunset, colors.bgBottomSunset, colors.warning] as const,
    energy: [colors.energy, colors.warning, colors.primary] as const,
    mystical: [colors.bgTop, colors.bgBottom, colors.primary2] as const
  };

  const selectedColors = gradientColors[variant];
  
  // Animation values for dynamic gradient effect
  const opacity = useSharedValue(0);
  const scale = useSharedValue(1.1);
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (animated) {
      // Fade in animation
      opacity.value = withTiming(1, { 
        duration: 1000, 
        easing: Easing.bezier(0.25, 0.46, 0.45, 0.94)
      });
      
      // Scale animation
      scale.value = withTiming(1, { 
        duration: 1500, 
        easing: Easing.bezier(0.34, 1.56, 0.64, 1)
      });

      // Subtle rotation for organic feel
      rotation.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 8000, easing: Easing.bezier(0.42, 0, 0.58, 1) }),
          withTiming(-1, { duration: 8000, easing: Easing.bezier(0.42, 0, 0.58, 1) })
        ),
        -1,
        true
      );
    } else {
      opacity.value = 1;
      scale.value = 1;
    }
  }, [animated, opacity, scale, rotation]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { scale: scale.value },
      { rotate: `${rotation.value * 0.5}deg` }
    ]
  }));

  return (
    <View style={styles.container}>
      {/* Main gradient background */}
      <AnimatedLinearGradient
        colors={selectedColors}
        style={[styles.gradient, animatedStyle]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
      {/* Overlay gradient for depth */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.1)', 'transparent']}
        style={styles.overlay}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />
      
      {/* Content */}
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
}

// Create animated linear gradient component
const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.3,
  },
  content: {
    flex: 1,
    position: 'relative',
    zIndex: 1,
  },
});
