import React, { useCallback } from 'react';
import { Pressable, PressableProps, ViewStyle, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { colors } from '../theme/colors';

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

type Props = PressableProps & {
  children: React.ReactNode;
  variant?: 'default' | 'glow' | 'scale' | 'lift';
  rippleColor?: string;
};

export function AnimatedPressable({ 
  children, 
  style, 
  variant = 'default',
  rippleColor = colors.primaryLight,
  ...props 
}: Props) {
  const pressed = useSharedValue(0);
  const glowOpacity = useSharedValue(0);
  const lift = useSharedValue(0);

  const onPressIn = useCallback(() => {
    pressed.value = withSpring(1, { damping: 15, stiffness: 300 });
    glowOpacity.value = withTiming(1, { duration: 200 });
    
    if (variant === 'lift') {
      lift.value = withTiming(-4, { duration: 150, easing: Easing.out(Easing.cubic) });
    }
  }, [pressed, glowOpacity, lift, variant]);

  const onPressOut = useCallback(() => {
    pressed.value = withSpring(0, { damping: 15, stiffness: 300 });
    glowOpacity.value = withTiming(0, { duration: 300 });
    
    if (variant === 'lift') {
      lift.value = withTiming(0, { duration: 200, easing: Easing.inOut(Easing.cubic) });
    }
  }, [pressed, glowOpacity, lift, variant]);

  const animStyle = useAnimatedStyle(() => {
    const scale = variant === 'scale' 
      ? interpolate(pressed.value, [0, 1], [1, 0.96])
      : interpolate(pressed.value, [0, 1], [1, 0.98]);

    return {
      transform: [
        { scale },
        { translateY: lift.value }
      ],
    };
  });

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value * 0.6,
    transform: [{ scale: interpolate(glowOpacity.value, [0, 1], [1, 1.1]) }],
  }));

  const rippleStyle = useAnimatedStyle(() => ({
    opacity: pressed.value * 0.3,
    transform: [{ scale: interpolate(pressed.value, [0, 1], [0.8, 1.2]) }],
  }));

  if (variant === 'glow') {
    return (
      <View style={style as ViewStyle}>
        {/* Glow effect */}
        <Animated.View style={[styles.glowEffect, glowStyle]} />
        
        {/* Main pressable */}
        <AnimatedPressableBase
          {...props}
          onPressIn={(e) => {
            onPressIn();
            props.onPressIn?.(e);
          }}
          onPressOut={(e) => {
            onPressOut();
            props.onPressOut?.(e);
          }}
          style={[styles.pressable, animStyle]}
        >
          {/* Ripple effect */}
          <Animated.View style={[styles.ripple, rippleStyle, { backgroundColor: rippleColor }]} />
          {children}
        </AnimatedPressableBase>
      </View>
    );
  }

  return (
    <AnimatedPressableBase
      {...props}
      onPressIn={(e) => {
        onPressIn();
        props.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        onPressOut();
        props.onPressOut?.(e);
      }}
      style={[style as any, animStyle]}
    >
      {children}
    </AnimatedPressableBase>
  );
}

const styles = {
  pressable: {
    position: 'relative' as const,
    overflow: 'hidden' as const,
  },
  glowEffect: {
    position: 'absolute' as const,
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 20,
    backgroundColor: colors.primary,
    opacity: 0.3,
    zIndex: -1,
  },
  ripple: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
  },
};
