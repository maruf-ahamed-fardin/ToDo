import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  useAnimatedValue,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTodos } from '../context/TodoContext';

interface AppPreloaderProps {
  isDataReady: boolean;
}

export function AppPreloader({ isDataReady }: AppPreloaderProps) {
  const { colors } = useTodos();
  const [visible, setVisible] = useState(true);

  const logoScale = useAnimatedValue(0.75);
  const logoOpacity = useAnimatedValue(0);
  const spinValue = useAnimatedValue(0);
  const pulseValue = useAnimatedValue(1);
  const barProgress = useAnimatedValue(0);
  const containerOpacity = useAnimatedValue(1);
  const containerScale = useAnimatedValue(1);

  useEffect(() => {
    // 1. Snappy spring entrance for logo
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6,
        tension: 90,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
    ]).start();

    // 2. Continuous smooth spinner rotation
    const spinLoop = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 1100,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    spinLoop.start();

    // 3. Subtle halo pulse
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseValue, {
          toValue: 1.14,
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulseValue, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    // 4. Fast progress bar fill
    Animated.timing(barProgress, {
      toValue: 1,
      duration: 750,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    return () => {
      spinLoop.stop();
      pulseLoop.stop();
    };
  }, [logoScale, logoOpacity, spinValue, pulseValue, barProgress]);

  useEffect(() => {
    if (!isDataReady) return;

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(containerOpacity, {
          toValue: 0,
          duration: 260,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(containerScale, {
          toValue: 1.05,
          duration: 260,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start(() => {
        setVisible(false);
      });
    }, 820);

    return () => clearTimeout(timer);
  }, [isDataReady, containerOpacity, containerScale]);

  if (!visible) return null;

  const rotateInterpolate = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      pointerEvents="auto"
      style={[
        styles.overlay,
        {
          backgroundColor: colors.background,
          opacity: containerOpacity,
          transform: [{ scale: containerScale }],
        },
      ]}
    >
      <Animated.View
        style={[
          styles.centerContent,
          {
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          },
        ]}
      >
        {/* Animated Logo + Orbit Spinner */}
        <View style={styles.logoStage}>
          {/* Pulsing Glow Halo */}
          <Animated.View
            style={[
              styles.pulseHalo,
              {
                backgroundColor: colors.primarySoft,
                borderColor: colors.primaryBorder,
                transform: [{ scale: pulseValue }],
              },
            ]}
          />

          {/* Rotating Spinner Ring */}
          <Animated.View
            style={[
              styles.spinnerRing,
              {
                borderColor: colors.borderSubtle,
                borderTopColor: colors.accent,
                borderRightColor: colors.accent,
                transform: [{ rotate: rotateInterpolate }],
              },
            ]}
          />

          {/* Core Brand Emblem Squircle */}
          <View
            style={[
              styles.logoBox,
              {
                backgroundColor: colors.primary,
              },
            ]}
          >
            <Ionicons name="layers" size={32} color="#FFFFFF" />
            <View
              style={[
                styles.sparkBadge,
                { backgroundColor: colors.accent },
              ]}
            >
              <Ionicons name="checkmark-sharp" size={11} color="#FFFFFF" />
            </View>
          </View>
        </View>

        {/* Brand Name & Subtitle */}
        <Text style={[styles.brandName, { color: colors.textPrimary }]}>
          TaskFlow
        </Text>
        <Text style={[styles.brandTagline, { color: colors.textSecondary }]}>
          Fast · Offline · Focused
        </Text>

        {/* Sleek Animated Progress Track */}
        <View
          style={[
            styles.progressTrack,
            { backgroundColor: colors.surfaceMuted },
          ]}
        >
          <Animated.View
            style={[
              styles.progressFill,
              {
                backgroundColor: colors.accent,
                transform: [
                  {
                    scaleX: barProgress,
                  },
                ],
              },
            ]}
          />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoStage: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  pulseHalo: {
    position: 'absolute',
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 1,
  },
  spinnerRing: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
  },
  logoBox: {
    width: 68,
    height: 68,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  sparkBadge: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  brandName: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  brandTagline: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    marginTop: 4,
    marginBottom: 22,
  },
  progressTrack: {
    width: 130,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    width: '100%',
    height: '100%',
    borderRadius: 2,
  },
});

