import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';

interface NavbarProps {
  userName: string;
  onHistoryPress: () => void;
  onSignOutPress: () => void;
  onLogoPress?: () => void;
}

export const Navbar = React.memo(({ userName, onHistoryPress, onSignOutPress, onLogoPress }: NavbarProps) => {
  const insets = useSafeAreaInsets();
  const historyScale = useSharedValue(1);
  const signOutScale = useSharedValue(1);

  const historyAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: historyScale.value }],
  }));

  const signOutAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: signOutScale.value }],
  }));

  const handlePressIn = (scale: any) => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = (scale: any) => {
    scale.value = withSpring(1);
  };

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 20) + 10 }]}>
      <TouchableOpacity onPress={onLogoPress} activeOpacity={0.7}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>QuizXO</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.userInfo}>
        <Text style={styles.welcomeText}>Bonjour,</Text>
        <Text style={styles.userName} numberOfLines={1}>{userName}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          onPress={onHistoryPress}
          onPressIn={() => handlePressIn(historyScale)}
          onPressOut={() => handlePressOut(historyScale)}
          activeOpacity={0.9}
        >
          <Animated.View style={[styles.actionButton, styles.historyButton, historyAnimatedStyle]}>
            <Ionicons name="time-outline" size={24} color={colors.primary} />
          </Animated.View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onSignOutPress}
          onPressIn={() => handlePressIn(signOutScale)}
          onPressOut={() => handlePressOut(signOutScale)}
          activeOpacity={0.9}
        >
          <Animated.View style={[styles.actionButton, styles.signOutButton, signOutAnimatedStyle]}>
            <Ionicons name="log-out-outline" size={24} color={colors.danger} />
          </Animated.View>
        </TouchableOpacity>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardBorder,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 1,
  },
  userInfo: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 20,
  },
  welcomeText: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '500',
  },
  userName: {
    fontSize: 18,
    color: colors.text,
    fontWeight: '700',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  historyButton: {
    borderColor: colors.primary,
    backgroundColor: `${colors.primary}10`,
  },
  signOutButton: {
    borderColor: colors.danger,
    backgroundColor: `${colors.danger}10`,
  },
});
