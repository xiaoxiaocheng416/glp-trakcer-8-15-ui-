import React from 'react';
import {
  View,
  StyleSheet,
  ViewProps,
  ViewStyle,
  TouchableOpacity,
  TouchableOpacityProps
} from 'react-native';
import { theme } from '../../constants/theme';

export interface CardProps extends ViewProps {
  variant?: 'default' | 'elevated' | 'bordered';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
}

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  padding = 'md',
  children,
  onPress,
  disabled = false,
  style,
  ...props
}) => {
  const cardStyle: ViewStyle[] = [
    styles.base,
    styles[variant],
    styles[`padding_${padding}` as keyof typeof styles] as ViewStyle,
    ...(disabled ? [styles.disabled] : []),
    ...(style ? [style as ViewStyle] : [])
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        style={cardStyle}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.8}
        {...(props as TouchableOpacityProps)}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={cardStyle} {...props}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.card,
  },

  // Variants
  default: {
    backgroundColor: theme.colors.card,
  },
  elevated: {
    backgroundColor: theme.colors.card,
    shadowColor: theme.shadows.md.shadowColor,
    shadowOffset: theme.shadows.md.shadowOffset,
    shadowOpacity: theme.shadows.md.shadowOpacity,
    shadowRadius: theme.shadows.md.shadowRadius,
    elevation: theme.shadows.md.elevation,
  },
  bordered: {
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },

  // Padding options
  padding_none: {
    padding: 0,
  },
  padding_sm: {
    padding: theme.spacing.xs,
  },
  padding_md: {
    padding: theme.spacing.sm,
  },
  padding_lg: {
    padding: theme.spacing.md,
  },

  // States
  disabled: {
    opacity: theme.opacity.disabled,
  },
});