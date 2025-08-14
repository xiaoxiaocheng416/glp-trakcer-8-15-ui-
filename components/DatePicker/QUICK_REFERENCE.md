# 📅 Date Picker Package - Quick Reference

## 🚀 30-Second Setup

```bash
# Copy to your project
cp -r date-picker-package ~/YourProject/src/components/DatePicker

# Install dependencies (if needed)
npx expo install @expo/vector-icons
```

## 📦 What's Included

### 3 Components
1. **InfiniteDatePicker** - Infinite scrolling date picker
2. **GlobalDateHeader** - Collapsible header with date picker
3. **DatePicker** - Simple 60-day range picker

### Utilities
- `createDateContext()` - Date comparison utilities
- `getContextualText()` - Dynamic UI text generator
- `dateUtils` - Helper functions

## 💻 Basic Usage

```typescript
import { InfiniteDatePicker } from './components/DatePicker';

function App() {
  const [date, setDate] = useState(new Date());
  
  return (
    <InfiniteDatePicker
      selectedDate={date}
      onDateSelect={setDate}
    />
  );
}
```

## 🎯 Copy-Paste Examples

### Example 1: Basic Date Picker
```typescript
<InfiniteDatePicker
  selectedDate={selectedDate}
  onDateSelect={setSelectedDate}
/>
```

### Example 2: With Header
```typescript
<GlobalDateHeader
  userName="John"
  greeting="Good Morning"
  selectedDate={selectedDate}
  onDateSelect={setSelectedDate}
/>
```

### Example 3: With Context
```typescript
const context = createDateContext(selectedDate);
const texts = getContextualText(context);

<Text>{texts.dateDisplay}</Text> // "Today", "Yesterday", "Jan 15"
<Text>{texts.relativeTime}</Text> // "2 days ago", "Tomorrow"
```

## 🎨 Key Features

✅ **Zero Config** - Works out of the box
✅ **TypeScript** - Full type support
✅ **Performance** - Lazy loads dates as needed
✅ **Customizable** - Modify styles easily
✅ **Context Aware** - Smart date utilities

## 📱 Component Props

### InfiniteDatePicker
```typescript
{
  selectedDate: Date;       // Required
  onDateSelect: (Date) => void; // Required
}
```

### GlobalDateHeader
```typescript
{
  selectedDate: Date;       // Required
  onDateSelect: (Date) => void; // Required
  userName?: string;        // Default: "Charlie"
  greeting?: string;        // Default: "Good Evening"
}
```

## 🛠 Customization Points

### Change Colors
```typescript
// In InfiniteDatePicker.tsx
const styles = StyleSheet.create({
  selectedText: {
    color: '#000000', // Change selected date color
  },
  todayText: {
    color: '#007AFF', // Change today indicator color
  },
});
```

### Adjust Dimensions
```typescript
const ITEM_WIDTH = 44;      // Width of each date
const VISIBLE_DAYS = 100;   // Initial days to load
const LOAD_THRESHOLD = 20;  // When to load more
```

## 🚨 Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| Missing icons | Install `@expo/vector-icons` |
| Scroll lag | Reduce `VISIBLE_DAYS` constant |
| Wrong timezone | Dates auto-normalize to midnight |
| State not updating | Ensure `Date` object is new instance |

## 📂 File Structure
```
date-picker-package/
├── components/
│   ├── InfiniteDatePicker.tsx  (8KB)
│   ├── GlobalDateHeader.tsx    (3KB)
│   └── DatePicker.tsx          (5KB)
├── utils/
│   └── dateContext.ts          (4KB)
├── index.ts                    (Exports)
├── package.json
└── README.md
```

## 🔄 Migration Commands

```bash
# Quick install
./install.sh ~/YourProject

# Manual copy
cp -r components/* ~/YourProject/src/components/
cp utils/* ~/YourProject/src/utils/

# Test it works
cd ~/YourProject
npm start
```

## 📝 To Give Another Claude

Just say:
> "I have a date picker package in `/date-picker-package/`. It includes infinite scrolling date picker, expandable header, and date utilities. Check the README.md for usage."

Or copy the entire folder:
```bash
zip -r date-picker.zip date-picker-package/
# Send date-picker.zip to new project
```

## ⚡ Performance Tips

1. **Memoize callbacks**: Use `useCallback` for `onDateSelect`
2. **Lazy load**: Component only renders ±100 days initially
3. **Virtualization**: Automatically loads more as you scroll
4. **Optimize re-renders**: Dates are normalized to prevent unnecessary updates

---
**Package Size**: ~20KB uncompressed
**Dependencies**: React Native only (+ optional @expo/vector-icons)
**License**: MIT