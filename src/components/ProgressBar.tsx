import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/theme';

interface ProgressBarProps {
  currentPage: number;
  totalPages: number;
}

export default function ProgressBar({ currentPage, totalPages }: ProgressBarProps) {
  const ratio = totalPages > 0 ? Math.min(1, Math.max(0, currentPage / totalPages)) : 0;
  const percent = Math.floor(ratio * 100);
  const animation = useRef(new Animated.Value(ratio)).current;

  useEffect(() => {
    // Animate width không dùng được native driver
    Animated.timing(animation, { toValue: ratio, duration: 300, useNativeDriver: false }).start();
  }, [animation, ratio]);

  const width = animation.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View>
      <View style={styles.labels}>
        <Text style={styles.text}>
          {currentPage} / {totalPages} trang
        </Text>
        <Text style={styles.percent}>{percent}%</Text>
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: percent }}
        style={styles.track}
      >
        <Animated.View style={[styles.fill, { width }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.small,
  },
  text: { color: theme.colors.secondaryText, fontSize: theme.fontSize.body },
  percent: { color: theme.colors.primary, fontSize: theme.fontSize.body, fontWeight: '700' },
  track: {
    height: 10,
    overflow: 'hidden',
    borderRadius: theme.borderRadius.round,
    backgroundColor: theme.colors.border,
  },
  fill: { height: '100%', backgroundColor: theme.colors.primary },
});
