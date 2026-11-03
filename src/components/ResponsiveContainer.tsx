import React from 'react';
import { StyleSheet, useWindowDimensions, View, ViewStyle } from 'react-native';
import { useTodos } from '../context/TodoContext';

interface ResponsiveContainerProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function ResponsiveContainer({
  children,
  style,
}: ResponsiveContainerProps) {
  const { width } = useWindowDimensions();
  const { colors } = useTodos();
  const isWide = width >= 500;

  return (
    <View
      style={[
        styles.outer,
        {
          backgroundColor: isWide
            ? colors.isDark
              ? '#050507'
              : '#E5E5EA'
            : colors.background,
        },
        isWide && styles.outerWide,
      ]}
    >
      <View
        style={[
          styles.inner,
          { backgroundColor: colors.background },
          isWide && [
            styles.innerWide,
            {
              borderColor: colors.border,
              backgroundColor: colors.background,
            },
          ],
          style,
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    minHeight: 0,
    width: '100%',
  },
  outerWide: {
    alignItems: 'center',
  },
  inner: {
    flex: 1,
    minHeight: 0,
    width: '100%',
  },
  innerWide: {
    maxWidth: 440,
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
});
