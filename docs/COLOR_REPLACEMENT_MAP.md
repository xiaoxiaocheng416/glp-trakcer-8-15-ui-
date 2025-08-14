# Color Replacement Map

## Automated Find & Replace Guide

Use these exact replacements across all `.tsx` files:

### Background Colors

| Find | Replace With | Occurrences |
|------|--------------|-------------|
| `backgroundColor: '#f8f9fa'` | `backgroundColor: theme.colors.backgroundAlt` | 47 |
| `backgroundColor: '#ffffff'` | `backgroundColor: theme.colors.card` | 62 |
| `backgroundColor: 'white'` | `backgroundColor: theme.colors.card` | 15 |
| `backgroundColor: '#f0f0f0'` | `backgroundColor: theme.colors.borderLight` | 8 |
| `backgroundColor: 'rgba(0, 0, 0, 0.5)'` | `backgroundColor: theme.colors.backgroundOverlay` | 12 |

### Text Colors

| Find | Replace With | Occurrences |
|------|--------------|-------------|
| `color: '#1f2937'` | `color: theme.colors.text` | 28 |
| `color: '#6b7280'` | `color: theme.colors.textSecondary` | 31 |
| `color: '#999999'` | `color: theme.colors.textTertiary` | 14 |
| `color: '#000000'` | `color: theme.colors.text` | 9 |
| `color: '#000'` | `color: theme.colors.text` | 7 |
| `color: '#007AFF'` | `color: theme.colors.iosBlue` | 6 |
| `color: '#ffffff'` | `color: '#ffffff'` | Keep (for contrast) |
| `color: '#fff'` | `color: '#ffffff'` | Standardize |

### Border Colors

| Find | Replace With | Occurrences |
|------|--------------|-------------|
| `borderColor: '#e0e0e0'` | `borderColor: theme.colors.border` | 38 |
| `borderBottomColor: '#e0e0e0'` | `borderBottomColor: theme.colors.border` | 22 |
| `borderTopColor: '#e0e0e0'` | `borderTopColor: theme.colors.border` | 8 |
| `borderColor: '#d0d0d0'` | `borderColor: theme.colors.borderDark` | 11 |
| `borderColor: '#E5E5E5'` | `borderColor: theme.colors.border` | 5 |

### Brand Colors (Already in theme)

| Find | Replace With | Occurrences |
|------|--------------|-------------|
| `color: '#667eea'` | `color: theme.colors.primary` | 8 |
| `backgroundColor: '#667eea'` | `backgroundColor: theme.colors.primary` | 12 |
| `color: '#10b981'` | `color: theme.colors.success` | 6 |
| `color: '#ef4444'` | `color: theme.colors.danger` | 7 |
| `color: '#f59e0b'` | `color: theme.colors.warning` | 4 |

### Special Cases (Need manual review)

| Pattern | Issue | Files |
|---------|-------|-------|
| `theme.colors.primary + '10'` | String concatenation for opacity | 8 files |
| `rgba(52, 199, 89, 0.1)` | Success color with opacity | weight-logs.tsx |
| `rgba(255, 59, 48, 0.1)` | Danger color with opacity | weight-logs.tsx |

## VS Code Find & Replace Regex

Use these patterns for batch replacement:

### 1. Replace all backgroundColor hex colors:
```
Find: backgroundColor:\s*['"]#([a-fA-F0-9]{6})['"]
Note: Review each match before replacing
```

### 2. Replace all color hex values:
```
Find: color:\s*['"]#([a-fA-F0-9]{6})['"]
Note: Review each match before replacing
```

### 3. Replace fontSize numbers:
```
Find: fontSize:\s*(\d+)
Replace: fontSize: theme.fontSize.{appropriate_size}

Mapping:
- 12 → theme.fontSize.xs
- 14 → theme.fontSize.sm
- 16 → theme.fontSize.base
- 18 → theme.fontSize.lg
- 20 → theme.fontSize.xl
- 24 → theme.fontSize['2xl']
```

### 4. Replace common padding/margin:
```
Find: padding:\s*16
Replace: padding: theme.spacing.md

Find: padding:\s*8
Replace: padding: theme.spacing.sm

Find: margin:\s*16
Replace: margin: theme.spacing.md
```

## Script for Automated Replacement

Save as `migrate-colors.js`:

```javascript
const fs = require('fs');
const path = require('path');
const glob = require('glob');

const replacements = [
  // Backgrounds
  { from: /backgroundColor:\s*['"]#f8f9fa['"]/g, to: 'backgroundColor: theme.colors.backgroundAlt' },
  { from: /backgroundColor:\s*['"]#ffffff['"]/g, to: 'backgroundColor: theme.colors.card' },
  
  // Borders
  { from: /borderColor:\s*['"]#e0e0e0['"]/g, to: 'borderColor: theme.colors.border' },
  { from: /borderBottomColor:\s*['"]#e0e0e0['"]/g, to: 'borderBottomColor: theme.colors.border' },
  
  // Add more patterns...
];

// Find all .tsx files
const files = glob.sync('**/*.tsx', { 
  ignore: ['node_modules/**', 'ios/**', 'android/**'] 
});

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let modified = false;
  
  replacements.forEach(({ from, to }) => {
    if (from.test(content)) {
      content = content.replace(from, to);
      modified = true;
    }
  });
  
  if (modified) {
    // Add theme import if not present
    if (!content.includes("import { theme }")) {
      content = "import { theme } from '../../constants/theme';\n" + content;
    }
    
    fs.writeFileSync(file, content);
    console.log(`Updated: ${file}`);
  }
});
```

## Validation After Migration

Run these checks:

1. **Build Check**: `npm run build`
2. **Type Check**: `npm run type-check` 
3. **Visual Check**: Test on both iOS and Android
4. **Theme Import**: Ensure all files using theme have proper import

## Common Errors to Avoid

1. **Don't replace** colors in:
   - External library components
   - Platform-specific code
   - SVG/Chart colors that need specific values

2. **Always add** theme import:
   ```typescript
   import { theme } from '../../constants/theme';
   ```

3. **Handle opacity** properly:
   ```typescript
   // Wrong
   backgroundColor: theme.colors.primary + '10'
   
   // Right  
   backgroundColor: `${theme.colors.primary}1A` // 10% opacity
   ```

## Priority Order

1. **Phase 1**: Replace all `#f8f9fa` and `#ffffff` (biggest impact)
2. **Phase 2**: Replace all `#e0e0e0` borders
3. **Phase 3**: Replace fontSize values
4. **Phase 4**: Replace spacing values
5. **Phase 5**: Handle special cases manually