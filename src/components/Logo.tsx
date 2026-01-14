import React, { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { colors } from '../theme/colors';

type LogoProps = {
  size?: number;
  animated?: boolean;
  style?: any;
  variant?: 'default' | 'glow' | 'pulse' | 'bounce';
};

export const Logo = React.memo(function Logo({ 
  size = 100, 
  animated = true, 
  style,
  variant = 'pulse' 
}: LogoProps) {
  // Animation values
  const scale = useSharedValue(0.5);
  const opacity = useSharedValue(0);
  const rotate = useSharedValue(0);
  const glowScale = useSharedValue(1.2);
  const bounce = useSharedValue(0);

  useEffect(() => {
    if (animated) {
      // Staggered entrance animation
      opacity.value = withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) });
      scale.value = withSpring(1, { damping: 8, stiffness: 200 });
      
      // Different animations based on variant
      switch (variant) {
        case 'pulse':
          // Continuous pulsing effect
          scale.value = withRepeat(
            withSequence(
              withTiming(1.1, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
              withTiming(0.95, { duration: 1000, easing: Easing.inOut(Easing.sin) })
            ),
            -1,
            true
          );
          glowScale.value = withRepeat(
            withSequence(
              withTiming(1.3, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
              withTiming(1.1, { duration: 1200, easing: Easing.inOut(Easing.sin) })
            ),
            -1,
            true
          );
          break;
          
        case 'glow':
          // Gentle floating animation
          bounce.value = withRepeat(
            withSequence(
              withTiming(-5, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
              withTiming(5, { duration: 2000, easing: Easing.inOut(Easing.sin) })
            ),
            -1,
            true
          );
          break;
          
        case 'bounce':
          // Bouncy animation
          bounce.value = withRepeat(
            withSequence(
              withTiming(-8, { duration: 800, easing: Easing.bezier(0.68, -0.55, 0.265, 1.55) }),
              withTiming(0, { duration: 800, easing: Easing.bezier(0.68, -0.55, 0.265, 1.55) })
            ),
            -1,
            true
          );
          break;
          
        default:
          // Subtle rotation
          rotate.value = withRepeat(
            withSequence(
              withTiming(3, { duration: 4000, easing: Easing.inOut(Easing.sin) }),
              withTiming(-3, { duration: 4000, easing: Easing.inOut(Easing.sin) })
            ),
            -1,
            true
          );
      }
    } else {
      opacity.value = 1;
      scale.value = 1;
    }
  }, [animated, variant, opacity, scale, rotate, glowScale, bounce]);

  // Main logo animation
  const logoAnimStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { scale: scale.value },
      { rotate: `${rotate.value}deg` },
      { translateY: bounce.value }
    ],
  }));

  // Glow effect animation
  const glowAnimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(opacity.value, [0, 1], [0, 0.6]),
    transform: [
      { scale: glowScale.value },
      { translateY: bounce.value }
    ],
  }));

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      {/* Glow effect background */}
      <Animated.View style={[styles.glowContainer, glowAnimStyle]}>
        <LinearGradient
          colors={[colors.primary, colors.primary2, colors.success]}
          style={styles.glowGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </Animated.View>
      
      {/* Main logo */}
      <Animated.View style={[styles.logoContainer, logoAnimStyle]}>
        <Image
          source={require('../../assets/quiz.png')}
          style={[styles.image, { width: size * 0.8, height: size * 0.8 }]}
          resizeMode="contain"
        />
      </Animated.View>
      
      {/* Decorative rings */}
      {variant === 'glow' && (
        <>
          <Animated.View style={[styles.ring, styles.ring1, glowAnimStyle]} />
          <Animated.View style={[styles.ring, styles.ring2, glowAnimStyle]} />
        </>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  glowContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    opacity: 0.3,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  ring: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: colors.primaryLight,
    borderRadius: 999,
    opacity: 0.3,
  },
  ring1: {
    width: '110%',
    height: '110%',
    top: '-5%',
    left: '-5%',
  },
  ring2: {
    width: '120%',
    height: '120%',
    top: '-10%',
    left: '-10%',
    opacity: 0.2,
  },
});




