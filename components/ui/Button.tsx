import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  TouchableOpacityProps,
  ViewStyle,
  TextStyle,
  ActivityIndicator
} from 'react-native';
import { theme } from '../../constants/theme';

export interface ButtonProps extends TouchableOpacityProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  ...props
}) => {
  const isDisabled = disabled || loading;

  const buttonStyle: ViewStyle[] = [
    styles.base,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
    isDisabled && styles.disabled,
    isDisabled && styles[`${variant}Disabled` as keyof typeof styles],
    style as ViewStyle
  ].filter(Boolean);

  const textStyle: TextStyle[] = [
    styles.text,
    styles[`${variant}Text` as keyof typeof styles],
    styles[`${size}Text` as keyof typeof styles],
    isDisabled && styles.disabledText
  ].filter(Boolean);

  return (
    <TouchableOpacity
      style={buttonStyle}
      disabled={isDisabled}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size={size === 'sm' ? 'small' : 'small'}
          color={variant === 'ghost' || variant === 'secondary' ? theme.colors.primary : '#ffffff'}
        />
      ) : (
        <Text style={textStyle}>
          {typeof children === 'string' ? children : children}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.borderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Variants
  primary: {
    backgroundColor: theme.colors.primary,
  },
  secondary: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  danger: {
    backgroundColor: theme.colors.danger,
  },

  // Sizes
  sm: {
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: theme.spacing.xxs,
    minHeight: 32,
  },
  md: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    minHeight: 40,
  },
  lg: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs2,
    minHeight: 48,
  },

  // Text styles
  text: {
    fontWeight: theme.fontWeight.medium as TextStyle['fontWeight'],
    textAlign: 'center',
  },
  primaryText: {
    color: '#ffffff',
  },
  secondaryText: {
    color: theme.colors.text,
  },
  ghostText: {
    color: theme.colors.primary,
  },
  dangerText: {
    color: '#ffffff',
  },

  // Text sizes
  smText: {
    fontSize: theme.fontSize.sm,
    lineHeight: theme.fontSize.sm * theme.lineHeight.normal,
  },
  mdText: {
    fontSize: theme.fontSize.base,
    lineHeight: theme.fontSize.base * theme.lineHeight.normal,
  },
  lgText: {
    fontSize: theme.fontSize.lg,
    lineHeight: theme.fontSize.lg * theme.lineHeight.normal,
  },

  // States
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: theme.opacity.disabled,
  },
  primaryDisabled: {
    backgroundColor: theme.colors.disabled,
  },
  secondaryDisabled: {
    borderColor: theme.colors.disabled,
  },
  ghostDisabled: {},
  dangerDisabled: {
    backgroundColor: theme.colors.disabled,
  },
  disabledText: {
    color: theme.colors.textSecondary,
  },
});