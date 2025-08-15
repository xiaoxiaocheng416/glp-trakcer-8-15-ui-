import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { InfiniteDatePicker } from './InfiniteDatePicker';
import { createDateContext, getContextualText } from '../utils/dateContext';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export interface GlobalDateHeaderProps {
  variant?: 'greeting' | 'title';
  userName?: string;
  greeting?: string;
  title?: string;
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  defaultExpanded?: boolean;
}

export const GlobalDateHeader: React.FC<GlobalDateHeaderProps> = ({
  variant = 'greeting',
  userName = "Charlie",
  greeting = "Good Evening",
  title = "Page Title",
  selectedDate,
  onDateSelect,
  defaultExpanded = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  
  // Get contextual date information
  const dateContext = createDateContext(selectedDate);
  const contextTexts = getContextualText(dateContext);

  // Format date for header display
  const formatHeaderDate = (date: Date): string => {
    if (dateContext.isViewingToday) {
      return "Today";
    }
    if (dateContext.daysDifference === -1) {
      return "Yesterday";
    }
    if (dateContext.daysDifference === 1) {
      return "Tomorrow";
    }
    
    const options: Intl.DateTimeFormatOptions = { 
      month: 'short', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('en-US', options);
  };

  // Toggle expand/collapse with LayoutAnimation
  const toggleExpand = () => {
    // Performance measurement
    if (__DEV__) {
      console.time('DayPicker_Animation');
    }
    
    // Configure animation before state change
    LayoutAnimation.configureNext(
      LayoutAnimation.create(
        200, // duration in ms
        LayoutAnimation.Types.easeInEaseOut,
        LayoutAnimation.Properties.opacity
      ),
      () => {
        // Animation completed callback
        if (__DEV__) {
          console.timeEnd('DayPicker_Animation');
        }
      }
    );
    
    setIsExpanded(!isExpanded);
  };

  // Handle date selection without auto-collapse
  const handleDateSelect = (date: Date) => {
    onDateSelect(date);
    // Keep date picker expanded after selection - user must manually close
  };

  return (
    <View style={styles.container}>
      {/* Header section */}
      <View style={styles.headerSection}>
        <View style={styles.leftContent}>
          {variant === 'greeting' ? (
            <>
              <Text style={styles.greeting}>{greeting},</Text>
              <Text style={styles.userName}>{userName} 👋</Text>
            </>
          ) : (
            <Text style={styles.pageTitle}>{title}</Text>
          )}
        </View>
        
        <TouchableOpacity 
          style={[
            styles.dateButton,
            dateContext.isViewingToday && styles.dateButtonToday
          ]}
          onPress={toggleExpand}
          activeOpacity={0.7}
        >
          <Ionicons 
            name="calendar-outline" 
            size={18} 
            color={dateContext.isViewingToday ? "#667eea" : "#666"} 
          />
          <Text style={[
            styles.dateText,
            dateContext.isViewingToday && styles.dateTextToday
          ]}>
            {formatHeaderDate(selectedDate)}
          </Text>
          <Ionicons 
            name={isExpanded ? "chevron-up" : "chevron-down"} 
            size={14} 
            color={dateContext.isViewingToday ? "#667eea" : "#666"} 
          />
        </TouchableOpacity>
      </View>
      
      {/* Simple conditional rendering with LayoutAnimation */}
      {isExpanded && (
        <View style={styles.datePickerContainer}>
          <InfiniteDatePicker 
            selectedDate={selectedDate}
            onDateSelect={handleDateSelect}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    paddingTop: 8,
  },
  headerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  leftContent: {
    flex: 1,
  },
  greeting: {
    fontSize: 18,
    color: '#6b7280',
  },
  userName: {
    fontSize: 30,
    fontWeight: '700',
    color: '#1f2937',
    marginTop: 4,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  dateButtonToday: {
    backgroundColor: '#667eea15',
    borderWidth: 1,
    borderColor: '#667eea30',
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  dateTextToday: {
    color: '#667eea',
  },
  datePickerContainer: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
});