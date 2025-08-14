# Migration Guide - Date Picker Package

## Quick Start (5 minutes)

### Step 1: Copy Package
```bash
# In your new project root
cp -r path/to/date-picker-package src/components/DatePicker
```

### Step 2: Install Dependencies
```bash
# If using Expo
npx expo install @expo/vector-icons

# If using React Native CLI
npm install @expo/vector-icons
# or remove Ionicons usage from GlobalDateHeader
```

### Step 3: Import and Use
```typescript
import { InfiniteDatePicker } from './components/DatePicker';

function App() {
  const [date, setDate] = useState(new Date());
  return <InfiniteDatePicker selectedDate={date} onDateSelect={setDate} />;
}
```

## Detailed Integration

### For Expo Projects

1. **Copy the package:**
```bash
mkdir -p src/components
cp -r date-picker-package src/components/DatePicker
```

2. **Update imports in your code:**
```typescript
// App.tsx
import { GlobalDateHeader } from './src/components/DatePicker';
```

3. **Use in your navigation:**
```typescript
// If using React Navigation
function MainStack() {
  const [globalDate, setGlobalDate] = useState(new Date());
  
  return (
    <View style={{ flex: 1 }}>
      <GlobalDateHeader
        selectedDate={globalDate}
        onDateSelect={setGlobalDate}
      />
      <NavigationContainer>
        {/* Your screens */}
      </NavigationContainer>
    </View>
  );
}
```

### For React Native CLI Projects

1. **Remove Expo dependencies (if not using Expo):**

Replace `@expo/vector-icons` in `GlobalDateHeader.tsx`:

```typescript
// Replace this:
import { Ionicons } from '@expo/vector-icons';

// With this (using react-native-vector-icons):
import Ionicons from 'react-native-vector-icons/Ionicons';
```

2. **Install react-native-vector-icons:**
```bash
npm install react-native-vector-icons
cd ios && pod install  # For iOS
```

### State Management Integration

#### With Redux Toolkit

```typescript
// dateSlice.ts
import { createSlice } from '@reduxjs/toolkit';

const dateSlice = createSlice({
  name: 'date',
  initialState: {
    selectedDate: new Date().toISOString(),
  },
  reducers: {
    setSelectedDate: (state, action) => {
      state.selectedDate = action.payload;
    },
  },
});

// Component
import { useSelector, useDispatch } from 'react-redux';
import { InfiniteDatePicker } from './components/DatePicker';

function DatePickerContainer() {
  const dispatch = useDispatch();
  const selectedDate = new Date(useSelector(state => state.date.selectedDate));
  
  return (
    <InfiniteDatePicker
      selectedDate={selectedDate}
      onDateSelect={(date) => dispatch(setSelectedDate(date.toISOString()))}
    />
  );
}
```

#### With Zustand

```typescript
// store.ts
import { create } from 'zustand';

const useStore = create((set) => ({
  selectedDate: new Date(),
  setSelectedDate: (date) => set({ selectedDate: date }),
}));

// Component
import { InfiniteDatePicker } from './components/DatePicker';
import { useStore } from './store';

function DatePickerContainer() {
  const { selectedDate, setSelectedDate } = useStore();
  
  return (
    <InfiniteDatePicker
      selectedDate={selectedDate}
      onDateSelect={setSelectedDate}
    />
  );
}
```

### Styling Customization

#### Theme Integration

```typescript
// Create a themed version
import { InfiniteDatePicker } from './components/DatePicker';
import { useTheme } from './theme';

function ThemedDatePicker(props) {
  const theme = useTheme();
  
  // Override styles
  const customStyles = StyleSheet.create({
    container: {
      backgroundColor: theme.colors.background,
    },
    selectedText: {
      color: theme.colors.primary,
    },
  });
  
  // You'll need to modify the component to accept style props
  return <InfiniteDatePicker {...props} styles={customStyles} />;
}
```

#### Dark Mode Support

```typescript
// Add to your components
import { useColorScheme } from 'react-native';

function AdaptiveDatePicker() {
  const colorScheme = useColorScheme();
  const [date, setDate] = useState(new Date());
  
  const isDark = colorScheme === 'dark';
  
  // Modify component internally or wrap it
  return (
    <View style={{ backgroundColor: isDark ? '#000' : '#fff' }}>
      <InfiniteDatePicker
        selectedDate={date}
        onDateSelect={setDate}
      />
    </View>
  );
}
```

### Performance Optimization

```typescript
// Memoize the picker if parent re-renders frequently
import React, { memo } from 'react';

const MemoizedDatePicker = memo(InfiniteDatePicker, (prevProps, nextProps) => {
  return prevProps.selectedDate.getTime() === nextProps.selectedDate.getTime();
});

// Use with React.useCallback for onDateSelect
function OptimizedParent() {
  const [date, setDate] = useState(new Date());
  
  const handleDateSelect = useCallback((newDate) => {
    setDate(newDate);
  }, []);
  
  return (
    <MemoizedDatePicker
      selectedDate={date}
      onDateSelect={handleDateSelect}
    />
  );
}
```

### Testing

```typescript
// __tests__/DatePicker.test.tsx
import { render, fireEvent } from '@testing-library/react-native';
import { InfiniteDatePicker } from '../components/DatePicker';

describe('InfiniteDatePicker', () => {
  it('renders correctly', () => {
    const { getByText } = render(
      <InfiniteDatePicker
        selectedDate={new Date('2024-01-15')}
        onDateSelect={() => {}}
      />
    );
    
    expect(getByText('15')).toBeTruthy();
  });
  
  it('calls onDateSelect when date is pressed', () => {
    const onDateSelect = jest.fn();
    const { getByText } = render(
      <InfiniteDatePicker
        selectedDate={new Date()}
        onDateSelect={onDateSelect}
      />
    );
    
    fireEvent.press(getByText('16'));
    expect(onDateSelect).toHaveBeenCalled();
  });
});
```

## Troubleshooting

### Common Issues

1. **"Cannot find module '@expo/vector-icons'"**
   - Solution: Install it or remove from GlobalDateHeader

2. **Scroll not working smoothly**
   - Solution: Ensure you're not wrapping in another ScrollView
   - Use `nestedScrollEnabled={true}` if needed

3. **Dates showing wrong timezone**
   - All dates are normalized to midnight local time
   - Use UTC methods if you need UTC dates

4. **Performance issues with many dates**
   - The infinite picker lazy-loads dates
   - Reduce VISIBLE_DAYS constant if needed

### Platform Specific

#### iOS
```typescript
// Add to Info.plist if using with date-related features
<key>NSCalendarsUsageDescription</key>
<string>This app needs access to calendar</string>
```

#### Android
```typescript
// No specific configuration needed
// Works out of the box
```

## Support

For issues or questions:
1. Check the EXAMPLE_USAGE.tsx file
2. Review the component source code
3. Modify as needed for your use case

## Version Compatibility

- React Native: 0.60.0+
- React: 16.8.0+ (Hooks support)
- Expo SDK: 42+ (if using Expo)