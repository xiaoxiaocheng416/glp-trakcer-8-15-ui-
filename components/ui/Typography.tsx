import React from 'react';
import { Text, TextProps, StyleSheet, TextStyle } from 'react-native';
import { theme } from '../../constants/theme';

export interface TypographyProps extends TextProps {
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label';
  color?: 'primary' | 'secondary' | 'tertiary' | 'error' | 'success' | 'warning';
  align?: 'left' | 'center' | 'right' | 'justify';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  children: React.ReactNode;
}

export const Typography: React.FC<TypographyProps> = ({
  variant = 'body',
  color = 'primary',
  align = 'left',
  weight,
  children,
  style,
  ...props
}) => {
  const textStyle: TextStyle[] = [
    styles[variant],
    styles[`color_${color}` as keyof typeof styles] as TextStyle,
    ...(align ? [{ textAlign: align } as TextStyle] : []),
    ...(weight ? [styles[`weight_${weight}` as keyof typeof styles] as TextStyle] : []),
    ...(style ? [style as TextStyle] : [])
  ];

  return (
    <Text style={textStyle} {...props}>
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  // Variants
  h1: {
    fontSize: theme.fontSize['3xl'],
    lineHeight: theme.fontSize['3xl'] * theme.lineHeight.tight,
    fontWeight: theme.fontWeight.bold as TextStyle['fontWeight'],
    color: theme.colors.text,
  },
  h2: {
    fontSize: theme.fontSize.xl,
    lineHeight: theme.fontSize.xl * theme.lineHeight.tight,
    fontWeight: theme.fontWeight.semibold as TextStyle['fontWeight'],
    color: theme.colors.text,
  },
  h3: {
    fontSize: theme.fontSize.lg,
    lineHeight: theme.fontSize.lg * theme.lineHeight.normal,
    fontWeight: theme.fontWeight.semibold as TextStyle['fontWeight'],
    color: theme.colors.text,
  },
  body: {
    fontSize: theme.fontSize.base,
    lineHeight: theme.fontSize.base * theme.lineHeight.normal,
    fontWeight: theme.fontWeight.regular as TextStyle['fontWeight'],
    color: theme.colors.text,
  },
  caption: {
    fontSize: theme.fontSize.sm,
    lineHeight: theme.fontSize.sm * theme.lineHeight.normal,
    fontWeight: theme.fontWeight.regular as TextStyle['fontWeight'],
    color: theme.colors.textSecondary,
  },
  label: {
    fontSize: theme.fontSize.xs,
    lineHeight: theme.fontSize.xs * theme.lineHeight.tight,
    fontWeight: theme.fontWeight.medium as TextStyle['fontWeight'],
    color: theme.colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Colors
  color_primary: {
    color: theme.colors.text,
  },
  color_secondary: {
    color: theme.colors.textSecondary,
  },
  color_tertiary: {
    color: theme.colors.textTertiary,
  },
  color_error: {
    color: theme.colors.danger,
  },
  color_success: {
    color: theme.colors.success,
  },
  color_warning: {
    color: theme.colors.warning,
  },

  // Weights
  weight_regular: {
    fontWeight: theme.fontWeight.regular as TextStyle['fontWeight'],
  },
  weight_medium: {
    fontWeight: theme.fontWeight.medium as TextStyle['fontWeight'],
  },
  weight_semibold: {
    fontWeight: theme.fontWeight.semibold as TextStyle['fontWeight'],
  },
  weight_bold: {
    fontWeight: theme.fontWeight.bold as TextStyle['fontWeight'],
  },
});