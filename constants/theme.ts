export const theme = {
  colors: {
    primary: '#667eea',
    primaryLight: '#818cf8',
    primaryDark: '#5468d4',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#3b82f6',
    background: '#f7f9fc',
    card: '#ffffff',
    text: '#1f2937',
    textSecondary: '#6b7280',
    textLight: '#9ca3af',
    border: '#e5e7eb',
    borderLight: '#f3f4f6',
    // Additional colors found in audit
    borderDark: '#d1d5db',
    backgroundAlt: '#ffffff',
    backgroundDark: '#f3f4f6',
    textTertiary: '#9ca3af',
    inputBackground: '#ffffff',
    inputBorder: '#e5e7eb',
    placeholder: '#9ca3af',
    disabled: '#f3f4f6',
    disabledText: '#9ca3af',
    overlay: 'rgba(0, 0, 0, 0.5)',
    // Chart colors found in usage
    chartGrid: '#e5e7eb',
    chartText: '#6b7280',
    chartLine: '#667eea',
    // Additional semantic colors
    successLight: '#d1fae5',
    warningLight: '#fed7aa',
    dangerLight: '#fee2e2',
    infoLight: '#dbeafe',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    // Additional spacing values found in audit
    xs2: 12,  // Between sm and md
    md2: 20,  // Between md and lg 
    lg2: 28,  // Between lg and xl
    xl2: 40,  // Between xl and xxl
    // Micro spacing
    xxs: 2,
    // Large spacing
    xxxl: 64,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
    // Additional radius values found in usage
    xs: 4,
    xxl: 32,
    none: 0,
  },
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    // Additional sizes found in audit
    xxs: 10,
    '5xl': 42,
    '6xl': 48,
  },
  fontWeight: {
    // Font weight system - matching common usage patterns
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    // Numeric aliases for compatibility
    '400': '400',
    '500': '500',
    '600': '600',
    '700': '700',
  },
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 6,
    },
    // Additional shadow variants
    none: {
      shadowColor: 'transparent',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0,
      shadowRadius: 0,
      elevation: 0,
    },
    xl: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 8,
    },
  },
  // Line heights for better typography
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
    loose: 2,
  },
  // Opacity values for consistent transparency
  opacity: {
    disabled: 0.5,
    overlay: 0.5,
    light: 0.3,
    medium: 0.7,
    dark: 0.9,
  },
};