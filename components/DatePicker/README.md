# Infinite Date Picker Package

A standalone React Native date picker component with infinite scrolling capability.

## Features
- ✅ Infinite horizontal scrolling
- ✅ Smooth animations with Animated API
- ✅ Expandable/collapsible header
- ✅ Today indicator
- ✅ Auto-loading of dates as you scroll
- ✅ TypeScript support
- ✅ Zero external dependencies (except React Native)

## Installation

```bash
# Copy the entire date-picker-package folder to your project
cp -r date-picker-package your-project/src/components/
```

## Required Dependencies

```json
{
  "react": "^18.0.0",
  "react-native": "^0.72.0",
  "@expo/vector-icons": "^14.0.0"
}
```

## Usage

### Basic Usage

```typescript
import { InfiniteDatePicker } from './date-picker-package';

function MyComponent() {
  const [selectedDate, setSelectedDate] = useState(new Date());

  return (
    <InfiniteDatePicker
      selectedDate={selectedDate}
      onDateSelect={setSelectedDate}
    />
  );
}
```

### With Global Header

```typescript
import { GlobalDateHeader } from './date-picker-package';

function App() {
  const [selectedDate, setSelectedDate] = useState(new Date());

  return (
    <GlobalDateHeader
      userName="Charlie"
      greeting="Good Morning"
      selectedDate={selectedDate}
      onDateSelect={setSelectedDate}
    />
  );
}
```

### Date Context Utilities

```typescript
import { createDateContext, getContextualText } from './date-picker-package/utils';

const context = createDateContext(selectedDate);
const texts = getContextualText(context);

console.log(texts.dateDisplay); // "Today", "Yesterday", "Tomorrow", or "Jan 15"
console.log(context.isViewingToday); // true/false
console.log(context.daysDifference); // number of days from today
```

## API Reference

### InfiniteDatePicker

| Prop | Type | Description |
|------|------|-------------|
| selectedDate | Date | Currently selected date |
| onDateSelect | (date: Date) => void | Callback when date is selected |

### GlobalDateHeader

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| userName | string | "Charlie" | User's name to display |
| greeting | string | "Good Evening" | Greeting message |
| selectedDate | Date | - | Currently selected date |
| onDateSelect | (date: Date) => void | - | Callback when date is selected |

### DatePicker (Simple Version)

| Prop | Type | Description |
|------|------|-------------|
| selectedDate | Date | Currently selected date |
| onDateSelect | (date: Date) => void | Callback when date is selected |

## Customization

### Styling

You can customize the styles by modifying the StyleSheet objects in each component:

```typescript
// InfiniteDatePicker.tsx
const styles = StyleSheet.create({
  container: {
    height: 80,
    backgroundColor: '#FFFFFF',
  },
  // ... modify as needed
});
```

### Constants

Adjust these constants in `InfiniteDatePicker.tsx`:

```typescript
const ITEM_WIDTH = 44;        // Width of each date item
const VISIBLE_DAYS = 100;     // Initial range of days to load
const LOAD_THRESHOLD = 20;    // When to load more dates
const LOAD_BATCH_SIZE = 30;   // How many dates to load at once
```

## File Structure

```
date-picker-package/
├── README.md
├── index.ts                    # Main exports
├── components/
│   ├── InfiniteDatePicker.tsx  # Main infinite scroll component
│   ├── GlobalDateHeader.tsx    # Header with expandable picker
│   └── DatePicker.tsx          # Simple fixed-range picker
└── utils/
    └── dateContext.ts          # Date utilities and context
```

## Migration Guide

To migrate to another project:

1. Copy the entire `date-picker-package` folder
2. Install required dependencies (@expo/vector-icons if using GlobalDateHeader)
3. Import and use components as shown above
4. Adjust styles to match your app's theme

## Notes

- All dates are normalized to midnight (00:00:00) for consistency
- The picker automatically handles timezone issues
- Scroll performance is optimized with lazy loading
- Memory efficient - only renders visible dates plus buffer

## License

MIT