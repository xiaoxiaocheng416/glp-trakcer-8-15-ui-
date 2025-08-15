import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { theme } from '../constants/theme';

interface ConcentrationRingProps {
  remainingMg: number;
  percentage: number;
  size?: number;
  strokeWidth?: number;
}

export const ConcentrationRing: React.FC<ConcentrationRingProps> = ({
  remainingMg,
  percentage,
  size = 200,
  strokeWidth = 12,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getColor = () => {
    if (percentage >= 70) return theme.colors.success;
    if (percentage >= 30) return theme.colors.warning;
    return theme.colors.danger;
  };

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.colors.borderLight}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={getColor()}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.textContainer}>
        <Text style={styles.mgAmount}>{remainingMg.toFixed(2)}mg</Text>
        <Text style={styles.percentage}>({percentage}%)</Text>
        <Text style={styles.label}>Remaining</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  textContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mgAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  percentage: {
    fontSize: 16,
    fontWeight: '400',
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  label: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: '400',
  },
});