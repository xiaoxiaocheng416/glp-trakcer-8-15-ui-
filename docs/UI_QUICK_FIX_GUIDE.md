# UI Quick Fix Implementation Guide

## Immediate Actions (1-2 hours)

### 1. Extend Theme System

Add these to `/constants/theme.ts`:

```typescript
export const theme = {
  colors: {
    // ... existing colors ...
    
    // Add missing colors
    border: '#e0e0e0',
    borderDark: '#d0d0d0', 
    backgroundAlt: '#f8f9fa',
    backgroundOverlay: 'rgba(0, 0, 0, 0.5)',
    iosBlue: '#007AFF',
    textTertiary: '#999999',
  },
  
  spacing: {
    // ... existing ...
    xs2: 12,
    md2: 20,
    lg2: 28,
    xl2: 40,
  },
  
  // Add new systems
  fontWeight: {
    regular: '400',
    medium: '500', 
    semibold: '600',
    bold: '700',
  },
  
  opacity: {
    overlay: 0.5,
    disabled: 0.5,
    hover: 0.7,
    light: 0.1,
  },
  
  layout: {
    headerHeight: 56,
    tabBarHeight: 60,
    buttonHeight: 48,
    inputHeight: 44,
  },
};
```

### 2. Create Base Components

Create `/components/ui/` folder with:

#### Button.tsx
```typescript
import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { theme } from '../../constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ 
  title, 
  onPress, 
  variant = 'primary',
  disabled = false,
  icon 
}) => {
  return (
    <TouchableOpacity
      style={[styles.base, styles[variant], disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={theme.opacity.hover}
    >
      {icon}
      <Text style={[styles.text, styles[`${variant}Text`]]}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: theme.layout.buttonHeight,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    gap: theme.spacing.sm,
  },
  primary: {
    backgroundColor: theme.colors.primary,
  },
  secondary: {
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  danger: {
    backgroundColor: theme.colors.danger,
  },
  disabled: {
    opacity: theme.opacity.disabled,
  },
  text: {
    fontSize: theme.fontSize.base,
    fontWeight: theme.fontWeight.semibold,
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
});
```

#### Card.tsx
```typescript
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { theme } from '../../constants/theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, style, noPadding }) => {
  return (
    <View style={[styles.card, noPadding && styles.noPadding, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    ...theme.shadows.md,
  },
  noPadding: {
    padding: 0,
  },
});
```

### 3. Style Constants Helper

Create `/constants/styles.ts`:

```typescript
import { theme } from './theme';

// Common style patterns
export const commonStyles = {
  // Headers
  screenHeader: {
    height: theme.layout.headerHeight,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
  },
  
  // Containers
  screenContainer: {
    flex: 1,
    backgroundColor: theme.colors.backgroundAlt,
  },
  
  contentPadding: {
    padding: theme.spacing.md,
  },
  
  // Typography presets
  h1: {
    fontSize: theme.fontSize['3xl'],
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
  },
  
  h2: {
    fontSize: theme.fontSize['2xl'],
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
  },
  
  h3: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
  },
  
  body: {
    fontSize: theme.fontSize.base,
    fontWeight: theme.fontWeight.regular,
    color: theme.colors.text,
  },
  
  caption: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.regular,
    color: theme.colors.textSecondary,
  },
  
  // Common patterns
  modalOverlay: {
    flex: 1,
    backgroundColor: theme.colors.backgroundOverlay,
    justifyContent: 'flex-end',
  },
  
  listSeparator: {
    height: theme.spacing.sm,
  },
  
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
};

// Interaction constants
export const interactions = {
  activeOpacity: theme.opacity.hover,
  activeOpacityLight: 0.9,
  animationDuration: 200,
};
```

### 4. Quick Migration Script

Run this to find and list all files needing updates:

```bash
# Find all hardcoded colors
grep -r "backgroundColor: '#" --include="*.tsx" .
grep -r "color: '#" --include="*.tsx" .

# Find all hardcoded spacing
grep -r "padding: [0-9]" --include="*.tsx" .
grep -r "margin: [0-9]" --include="*.tsx" .

# Find all hardcoded fontSize
grep -r "fontSize: [0-9]" --include="*.tsx" .
```

### 5. Priority File Updates

Start with these high-impact files:

1. **weight-logs.tsx** - 9 hardcoded colors, 17 hardcoded spacings
2. **weight-management.tsx** - 10 hardcoded colors, 40 hardcoded spacings  
3. **my-journey.tsx** - 20 hardcoded colors, 25 hardcoded spacings
4. **injection.tsx** - 6 hardcoded colors, 12 hardcoded spacings

### Example Migration

Before:
```typescript
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
});
```

After:
```typescript
import { theme, commonStyles } from '../../constants';

const styles = StyleSheet.create({
  container: {
    ...commonStyles.screenContainer,
  },
  header: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderBottomColor: theme.colors.border,
  },
  title: {
    ...commonStyles.h3,
  },
});
```

## Testing Checklist

After implementing changes:

- [ ] All screens render correctly
- [ ] Touch interactions feel consistent
- [ ] Modal overlays have same opacity
- [ ] Text hierarchy is clear
- [ ] Colors match brand guidelines
- [ ] Spacing creates visual rhythm
- [ ] Components are reusable

## Next Steps

1. Replace one screen completely as proof of concept
2. Get team buy-in on new patterns
3. Gradually migrate remaining screens
4. Document component usage
5. Add visual regression tests