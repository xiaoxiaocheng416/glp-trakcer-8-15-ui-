import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  Dimensions,
} from 'react-native';

export interface DatePickerProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
}

const ITEM_WIDTH = 44;
const DAYS_RANGE = 30;
const SCREEN_WIDTH = Dimensions.get('window').width;

export const DatePicker: React.FC<DatePickerProps> = ({ selectedDate, onDateSelect }) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(DAYS_RANGE); // Default to today

  // Generate date array
  const generateDates = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const dates = [];
    
    // Generate dates for -30 to +30 days
    for (let i = -DAYS_RANGE; i <= DAYS_RANGE; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push({
        date,
        index: i + DAYS_RANGE, // 0-60 index
        offset: i, // -30 to 30 offset
      });
    }
    
    return dates;
  };

  const dates = generateDates();

  // Format weekday
  const formatWeekday = (date: Date): string => {
    const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    return weekdays[date.getDay()];
  };

  // Select date
  const selectDateByIndex = (index: number) => {
    if (isScrolling) return;
    
    setSelectedIndex(index);
    const dateItem = dates[index];
    if (dateItem) {
      onDateSelect(dateItem.date);
      scrollToCenter(index, true);
    }
  };

  // Scroll to center
  const scrollToCenter = (index: number, animated = true) => {
    if (!scrollViewRef.current) return;
    
    const scrollX = index * ITEM_WIDTH;
    scrollViewRef.current.scrollTo({
      x: scrollX,
      animated,
    });
  };

  // Handle scroll end - snap to nearest date
  const handleMomentumScrollEnd = (event: any) => {
    const scrollX = event.nativeEvent.contentOffset.x;
    const nearestIndex = Math.round(scrollX / ITEM_WIDTH);
    const clampedIndex = Math.max(0, Math.min(dates.length - 1, nearestIndex));
    
    // Snap to nearest date
    selectDateByIndex(clampedIndex);
  };

  // Handle scroll begin and end
  const handleScrollBeginDrag = () => {
    setIsScrolling(true);
  };

  const handleScrollEndDrag = () => {
    setTimeout(() => {
      setIsScrolling(false);
    }, 100);
  };

  // Initialize - scroll to selected date or today
  useEffect(() => {
    const targetIndex = dates.findIndex(item => 
      item.date.toDateString() === selectedDate.toDateString()
    );
    
    const initialIndex = targetIndex !== -1 ? targetIndex : DAYS_RANGE;
    setSelectedIndex(initialIndex);
    
    setTimeout(() => {
      scrollToCenter(initialIndex, false);
    }, 100);
  }, []);

  // Update when external selected date changes
  useEffect(() => {
    const targetIndex = dates.findIndex(item => 
      item.date.toDateString() === selectedDate.toDateString()
    );
    
    if (targetIndex !== -1 && targetIndex !== selectedIndex) {
      setSelectedIndex(targetIndex);
      scrollToCenter(targetIndex, true);
    }
  }, [selectedDate]);

  return (
    <View style={styles.container}>
      {/* Center indicator */}
      <View style={styles.centerIndicator} />
      
      {/* Date scroll view */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContainer,
          { 
            paddingLeft: SCREEN_WIDTH / 2 - ITEM_WIDTH / 2,
            paddingRight: SCREEN_WIDTH / 2 - ITEM_WIDTH / 2,
          }
        ]}
        onScrollBeginDrag={handleScrollBeginDrag}
        onScrollEndDrag={handleScrollEndDrag}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        snapToInterval={ITEM_WIDTH}
        decelerationRate="fast"
      >
        {dates.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.dateItem,
              selectedIndex === index && styles.selectedDateItem,
            ]}
            onPress={() => selectDateByIndex(index)}
            activeOpacity={0.7}
          >
            <Text style={[
              styles.weekdayText,
              selectedIndex === index && styles.selectedText,
            ]}>
              {formatWeekday(item.date)}
            </Text>
            <Text style={[
              styles.dateText,
              selectedIndex === index && styles.selectedText,
              item.offset === 0 && selectedIndex !== index && styles.todayText,
            ]}>
              {item.date.getDate()}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 80,
    backgroundColor: '#FFFFFF',
    position: 'relative',
  },
  centerIndicator: {
    position: 'absolute',
    left: SCREEN_WIDTH / 2 - 21,
    top: '50%',
    transform: [{ translateY: -25 }],
    width: 42,
    height: 50,
    backgroundColor: 'rgba(0, 0, 0, 0.08)',
    borderRadius: 21,
    zIndex: 1,
  },
  scrollContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 80,
  },
  dateItem: {
    width: ITEM_WIDTH,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    zIndex: 2,
  },
  selectedDateItem: {
    // Visual selection provided by center indicator
  },
  weekdayText: {
    fontSize: 11,
    color: '#8E8E93',
    marginBottom: 2,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  dateText: {
    fontSize: 17,
    color: '#8E8E93',
    fontWeight: '600',
  },
  selectedText: {
    color: '#000000',
    fontWeight: '700',
  },
  todayText: {
    color: '#007AFF',
    fontWeight: '700',
  },
});