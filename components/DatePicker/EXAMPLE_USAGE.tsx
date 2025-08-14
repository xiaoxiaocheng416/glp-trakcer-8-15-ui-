/**
 * Example usage of the date picker package
 * Copy this file to your project and modify as needed
 */

import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  Button,
} from 'react-native';

// Import components from the package
import {
  InfiniteDatePicker,
  GlobalDateHeader,
  DatePicker,
  createDateContext,
  getContextualText,
} from './index'; // or from 'react-native-infinite-date-picker' if published

export default function DatePickerExample() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showSimplePicker, setShowSimplePicker] = useState(false);

  // Use date context utilities
  const dateContext = createDateContext(selectedDate);
  const contextTexts = getContextualText(dateContext);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Example 1: Global Date Header with Expandable Picker */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Global Date Header</Text>
          <GlobalDateHeader
            userName="John Doe"
            greeting="Good Morning"
            selectedDate={selectedDate}
            onDateSelect={setSelectedDate}
          />
        </View>

        {/* Example 2: Standalone Infinite Date Picker */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Infinite Date Picker</Text>
          <InfiniteDatePicker
            selectedDate={selectedDate}
            onDateSelect={setSelectedDate}
          />
        </View>

        {/* Example 3: Simple Date Picker (30 days range) */}
        {showSimplePicker && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Simple Date Picker</Text>
            <DatePicker
              selectedDate={selectedDate}
              onDateSelect={setSelectedDate}
            />
          </View>
        )}

        <Button
          title={showSimplePicker ? "Hide Simple Picker" : "Show Simple Picker"}
          onPress={() => setShowSimplePicker(!showSimplePicker)}
        />

        {/* Display selected date and context info */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>Selected Date Info:</Text>
          <Text style={styles.infoText}>
            Date: {selectedDate.toLocaleDateString()}
          </Text>
          <Text style={styles.infoText}>
            Display: {contextTexts.dateDisplay}
          </Text>
          <Text style={styles.infoText}>
            Relative: {contextTexts.relativeTime}
          </Text>
          <Text style={styles.infoText}>
            Is Today: {dateContext.isViewingToday ? 'Yes' : 'No'}
          </Text>
          <Text style={styles.infoText}>
            Days from today: {dateContext.daysDifference}
          </Text>
          <Text style={styles.infoText}>
            Action: {contextTexts.actionButtonText}
          </Text>
        </View>

        {/* Example of contextual UI */}
        <View style={styles.contextualSection}>
          <Text style={styles.contextualTitle}>{contextTexts.pageTitle}</Text>
          <Text style={styles.contextualSubtitle}>{contextTexts.moodTitle}</Text>
          
          {contextTexts.canLogData ? (
            <View style={styles.actionButton}>
              <Text style={styles.actionButtonText}>
                {contextTexts.actionButtonText}
              </Text>
            </View>
          ) : (
            <Text style={styles.disabledText}>
              Cannot log data for future dates
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  section: {
    marginVertical: 20,
    backgroundColor: 'white',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    padding: 15,
    backgroundColor: '#f0f0f0',
  },
  infoSection: {
    margin: 20,
    padding: 15,
    backgroundColor: 'white',
    borderRadius: 10,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    marginVertical: 2,
    color: '#666',
  },
  contextualSection: {
    margin: 20,
    padding: 15,
    backgroundColor: 'white',
    borderRadius: 10,
  },
  contextualTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  contextualSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
  },
  actionButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
});

/**
 * Advanced Usage Examples
 */

// 1. With Redux/Zustand State Management
/*
import { useStore } from './store';

function DatePickerWithStore() {
  const selectedDate = useStore(state => state.selectedDate);
  const setSelectedDate = useStore(state => state.setSelectedDate);
  
  return (
    <InfiniteDatePicker
      selectedDate={selectedDate}
      onDateSelect={setSelectedDate}
    />
  );
}
*/

// 2. With Custom Styling
/*
function CustomStyledPicker() {
  const [date, setDate] = useState(new Date());
  
  return (
    <View style={{ backgroundColor: '#000' }}>
      <InfiniteDatePicker
        selectedDate={date}
        onDateSelect={setDate}
      />
    </View>
  );
}
*/

// 3. With Date Restrictions
/*
function RestrictedDatePicker() {
  const [date, setDate] = useState(new Date());
  
  const handleDateSelect = (newDate: Date) => {
    // Only allow dates within the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    if (newDate >= thirtyDaysAgo && newDate <= new Date()) {
      setDate(newDate);
    } else {
      Alert.alert('Invalid Date', 'Please select a date within the last 30 days');
    }
  };
  
  return (
    <InfiniteDatePicker
      selectedDate={date}
      onDateSelect={handleDateSelect}
    />
  );
}
*/

// 4. With Navigation Integration
/*
import { useNavigation } from '@react-navigation/native';

function DatePickerWithNavigation() {
  const navigation = useNavigation();
  const [date, setDate] = useState(new Date());
  
  const handleDateSelect = (newDate: Date) => {
    setDate(newDate);
    // Navigate to day detail screen
    navigation.navigate('DayDetail', { date: newDate.toISOString() });
  };
  
  return (
    <GlobalDateHeader
      selectedDate={date}
      onDateSelect={handleDateSelect}
    />
  );
}
*/