// Date utility functions - native implementations without external dependencies

// Helper function to check if two dates are the same day
const isSameDay = (date1: Date, date2: Date): boolean => {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate();
};

// Helper function to calculate difference in days
const differenceInDays = (date1: Date, date2: Date): number => {
  const timeDiff = date1.getTime() - date2.getTime();
  return Math.floor(timeDiff / (1000 * 60 * 60 * 24));
};

// Helper function to format date
const format = (date: Date, formatStr: string): string => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthsFull = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  
  if (formatStr === 'MMM d') {
    return `${months[date.getMonth()]} ${date.getDate()}`;
  }
  if (formatStr === 'MMMM d, yyyy') {
    return `${monthsFull[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  }
  if (formatStr === 'MM/dd/yyyy') {
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${month}/${day}/${date.getFullYear()}`;
  }
  return date.toLocaleDateString();
};

export interface DateContext {
  selectedDate: Date;
  actualToday: Date;
  isViewingToday: boolean;
  isViewingPast: boolean;
  isViewingFuture: boolean;
  daysDifference: number;
}

/**
 * Creates a date context object with useful date comparisons
 * @param selectedDate The currently selected date
 * @returns DateContext object with date comparison utilities
 */
export const createDateContext = (selectedDate: Date): DateContext => {
  const actualToday = new Date();
  actualToday.setHours(0, 0, 0, 0);
  
  const normalizedSelectedDate = new Date(selectedDate);
  normalizedSelectedDate.setHours(0, 0, 0, 0);
  
  const isViewingToday = isSameDay(normalizedSelectedDate, actualToday);
  const isViewingPast = normalizedSelectedDate < actualToday;
  const isViewingFuture = normalizedSelectedDate > actualToday;
  const daysDifference = differenceInDays(normalizedSelectedDate, actualToday);
  
  return {
    selectedDate: normalizedSelectedDate,
    actualToday,
    isViewingToday,
    isViewingPast,
    isViewingFuture,
    daysDifference
  };
};

/**
 * Generates contextual text based on date context
 * Useful for dynamic UI text that changes based on selected date
 * @param context DateContext object from createDateContext
 * @returns Object with various contextual text strings
 */
export const getContextualText = (context: DateContext) => {
  const { selectedDate, isViewingToday, isViewingPast, isViewingFuture, daysDifference } = context;
  
  return {
    // Mood selector title
    moodTitle: isViewingToday 
      ? "How are you feeling today?"
      : isViewingPast 
        ? `How were you feeling on ${format(selectedDate, 'MMM d')}?`
        : `Predicted mood for ${format(selectedDate, 'MMM d')}`,
    
    // Injection status
    injectionStatus: isViewingToday
      ? "Log today's injection"
      : isViewingPast
        ? `Injection on ${format(selectedDate, 'MMM d')}`
        : `Scheduled for ${format(selectedDate, 'MMM d')}`,
    
    // Date display
    dateDisplay: isViewingToday
      ? "Today"
      : isViewingPast
        ? daysDifference === -1 
          ? "Yesterday"
          : format(selectedDate, 'MMM d')
        : daysDifference === 1
          ? "Tomorrow"  
          : format(selectedDate, 'MMM d'),
    
    // Page title
    pageTitle: isViewingToday
      ? "Today's Records"
      : isViewingPast
        ? `${format(selectedDate, 'MMM d')} Records`
        : `${format(selectedDate, 'MMM d')} Predictions`,
    
    // Feature availability
    canLogData: isViewingToday || isViewingPast,
    canEditData: isViewingToday || isViewingPast,
    showPredictions: isViewingFuture,
    
    // Relative time
    relativeTime: (() => {
      if (isViewingToday) return "Today";
      if (daysDifference === -1) return "Yesterday";
      if (daysDifference === 1) return "Tomorrow";
      if (daysDifference < -1) return `${Math.abs(daysDifference)} days ago`;
      if (daysDifference > 1) return `In ${daysDifference} days`;
      return "";
    })(),
    
    // Action button text
    actionButtonText: isViewingToday
      ? "Add Entry"
      : isViewingPast
        ? "Edit Entry"
        : "View Prediction",
  };
};

/**
 * Additional date utilities
 */
export const dateUtils = {
  /**
   * Get start of day (midnight)
   */
  startOfDay: (date: Date): Date => {
    const newDate = new Date(date);
    newDate.setHours(0, 0, 0, 0);
    return newDate;
  },
  
  /**
   * Get end of day (23:59:59.999)
   */
  endOfDay: (date: Date): Date => {
    const newDate = new Date(date);
    newDate.setHours(23, 59, 59, 999);
    return newDate;
  },
  
  /**
   * Add days to a date
   */
  addDays: (date: Date, days: number): Date => {
    const newDate = new Date(date);
    newDate.setDate(newDate.getDate() + days);
    return newDate;
  },
  
  /**
   * Check if date is weekend
   */
  isWeekend: (date: Date): boolean => {
    const day = date.getDay();
    return day === 0 || day === 6;
  },
  
  /**
   * Get week number
   */
  getWeekNumber: (date: Date): number => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  },
  
  /**
   * Format time (HH:MM)
   */
  formatTime: (date: Date): string => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  },
};