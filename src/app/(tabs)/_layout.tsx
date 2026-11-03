import React, { useEffect } from 'react';
import { Animated, Platform, StyleSheet, useAnimatedValue, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTodos } from '../../context/TodoContext';
import { ResponsiveContainer } from '../../components/ResponsiveContainer';

interface TabIconProps {
  focused: boolean;
  activeIcon: keyof typeof Ionicons.glyphMap;
  inactiveIcon: keyof typeof Ionicons.glyphMap;
  accentColor: string;
  softBg: string;
  mutedColor: string;
}

function CoolTabIcon({
  focused,
  activeIcon,
  inactiveIcon,
  accentColor,
  softBg,
  mutedColor,
}: TabIconProps) {
  const scaleAnim = useAnimatedValue(focused ? 1 : 0.92);

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: focused ? 1.06 : 1,
      friction: 5,
      tension: 140,
      useNativeDriver: true,
    }).start();
  }, [focused, scaleAnim]);

  return (
    <Animated.View
      style={[
        styles.iconPill,
        focused && { backgroundColor: softBg },
        { transform: [{ scale: scaleAnim }] },
      ]}
    >
      <Ionicons
        name={focused ? activeIcon : inactiveIcon}
        size={21}
        color={focused ? accentColor : mutedColor}
      />
      {focused && (
        <View
          style={[styles.activeDot, { backgroundColor: accentColor }]}
        />
      )}
    </Animated.View>
  );
}

export default function TabsLayout() {
  const { colors, stats } = useTodos();

  return (
    <ResponsiveContainer>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.textPrimary,
          tabBarInactiveTintColor: colors.textMuted,
          sceneStyle: {
            backgroundColor: colors.background,
          },
          tabBarStyle: {
            backgroundColor: colors.tabBarBg,
            borderTopColor: colors.borderSubtle,
            borderTopWidth: 1,
            height: Platform.OS === 'ios' ? 86 : 66,
            paddingTop: 6,
            paddingBottom: Platform.OS === 'ios' ? 24 : 8,
            elevation: 0,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '700',
            marginTop: 2,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Tasks',
            tabBarBadge: stats.active > 0 ? stats.active : undefined,
            tabBarBadgeStyle: {
              backgroundColor: colors.accent,
              color: '#FFFFFF',
              fontSize: 10,
              fontWeight: '800',
            },
            tabBarIcon: ({ focused }) => (
              <CoolTabIcon
                focused={focused}
                activeIcon="layers"
                inactiveIcon="layers-outline"
                accentColor={colors.accent}
                softBg={colors.primarySoft}
                mutedColor={colors.textMuted}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="focus"
          options={{
            title: 'Focus',
            tabBarIcon: ({ focused }) => (
              <CoolTabIcon
                focused={focused}
                activeIcon="flame"
                inactiveIcon="flame-outline"
                accentColor={colors.accent}
                softBg={colors.primarySoft}
                mutedColor={colors.textMuted}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="analytics"
          options={{
            title: 'Activity',
            tabBarIcon: ({ focused }) => (
              <CoolTabIcon
                focused={focused}
                activeIcon="pulse"
                inactiveIcon="pulse-outline"
                accentColor={colors.accent}
                softBg={colors.primarySoft}
                mutedColor={colors.textMuted}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: 'Settings',
            tabBarIcon: ({ focused }) => (
              <CoolTabIcon
                focused={focused}
                activeIcon="cog"
                inactiveIcon="cog-outline"
                accentColor={colors.accent}
                softBg={colors.primarySoft}
                mutedColor={colors.textMuted}
              />
            ),
          }}
        />
      </Tabs>
    </ResponsiveContainer>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    width: 48,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeDot: {
    position: 'absolute',
    bottom: 2,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
