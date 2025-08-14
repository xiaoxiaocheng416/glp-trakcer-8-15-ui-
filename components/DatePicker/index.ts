// Main exports for the date picker package

// Components
export { InfiniteDatePicker } from './components/InfiniteDatePicker';
export { GlobalDateHeader } from './components/GlobalDateHeader';
export { DatePicker } from './components/DatePicker';

// Types
export type { 
  InfiniteDatePickerProps,
  DateItem 
} from './components/InfiniteDatePicker';

export type { 
  GlobalDateHeaderProps 
} from './components/GlobalDateHeader';

export type { 
  DatePickerProps 
} from './components/DatePicker';

// Utilities
export { 
  createDateContext,
  getContextualText,
  type DateContext 
} from './utils/dateContext';