import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';

export interface InfiniteDatePickerProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
}

export interface DateItem {
  date: Date;
  offset: number;
  key: string;
}

const ITEM_WIDTH = 44;
const SCREEN_WIDTH = Dimensions.get('window').width;
const VISIBLE_DAYS = 100; // Initial range of days to load
const LOAD_THRESHOLD = 20; // Distance from edge when to load more
const LOAD_BATCH_SIZE = 30; // Number of days to load at once

export const InfiniteDatePicker: React.FC<InfiniteDatePickerProps> = ({ 
  selectedDate, 
  onDateSelect 
}) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const [dates, setDates] = useState<DateItem[]>([]);
  const [minLoadedOffset, setMinLoadedOffset] = useState(-VISIBLE_DAYS);
  const [maxLoadedOffset, setMaxLoadedOffset] = useState(VISIBLE_DAYS);
  const [currentCenterOffset, setCurrentCenterOffset] = useState(0);
  
  const today = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);

  // Create date item
  const createDateItem = (offset: number): DateItem => {
    // Use timestamp calculation to avoid month switching issues
    const date = new Date(today.getTime() + (offset * 24 * 60 * 60 * 1000));
    date.setHours(0, 0, 0, 0);
    return {
      date,
      offset,
      key: `date-${offset}-${date.getTime()}`, // Make key more unique
    };
  };

  // Generate initial date range
  const generateInitialDates = useCallback(() => {
    const newDates: DateItem[] = [];
    for (let offset = minLoadedOffset; offset <= maxLoadedOffset; offset++) {
      newDates.push(createDateItem(offset));
    }
    return newDates;
  }, [minLoadedOffset, maxLoadedOffset, today]);

  // Initialize date data
  useEffect(() => {
    const initialDates = generateInitialDates();
    setDates(initialDates);
    
    // Calculate initial selected date offset
    const normalizedSelected = new Date(selectedDate);
    normalizedSelected.setHours(0, 0, 0, 0);
    const timeDiff = normalizedSelected.getTime() - today.getTime();
    const selectedOffset = Math.round(timeDiff / (1000 * 60 * 60 * 24));
    setCurrentCenterOffset(selectedOffset);
    
    // Delay scroll to initial position
    setTimeout(() => {
      scrollToOffset(selectedOffset, false);
    }, 100);
  }, []);

  // Watch external selectedDate changes and sync
  useEffect(() => {
    const normalizedSelected = new Date(selectedDate);
    normalizedSelected.setHours(0, 0, 0, 0);
    const timeDiff = normalizedSelected.getTime() - today.getTime();
    const newOffset = Math.round(timeDiff / (1000 * 60 * 60 * 24));
    
    if (newOffset !== currentCenterOffset) {
      setCurrentCenterOffset(newOffset);
      scrollToOffset(newOffset, true);
      checkLoadMore(newOffset);
    }
  }, [selectedDate, today, currentCenterOffset]);

  // Format weekday
  const formatWeekday = (date: Date): string => {
    const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    return weekdays[date.getDay()];
  };

  // Load more dates (before)
  const loadMoreDatesBefore = useCallback(() => {
    const newMinOffset = minLoadedOffset - LOAD_BATCH_SIZE;
    const newDates: DateItem[] = [];
    
    for (let offset = newMinOffset; offset < minLoadedOffset; offset++) {
      newDates.push(createDateItem(offset));
    }
    
    setDates(prevDates => [...newDates, ...prevDates]);
    setMinLoadedOffset(newMinOffset);
    
    // Adjust scroll position to maintain visual stability
    if (scrollViewRef.current) {
      const additionalWidth = LOAD_BATCH_SIZE * ITEM_WIDTH;
      scrollViewRef.current.scrollTo({
        x: additionalWidth,
        animated: false,
      });
    }
  }, [minLoadedOffset, today]);

  // Load more dates (after)
  const loadMoreDatesAfter = useCallback(() => {
    const newMaxOffset = maxLoadedOffset + LOAD_BATCH_SIZE;
    const newDates: DateItem[] = [];
    
    for (let offset = maxLoadedOffset + 1; offset <= newMaxOffset; offset++) {
      newDates.push(createDateItem(offset));
    }
    
    setDates(prevDates => [...prevDates, ...newDates]);
    setMaxLoadedOffset(newMaxOffset);
  }, [maxLoadedOffset, today]);

  // Check if need to load more
  const checkLoadMore = useCallback((offset: number) => {
    if (offset - minLoadedOffset < LOAD_THRESHOLD) {
      loadMoreDatesBefore();
    }
    if (maxLoadedOffset - offset < LOAD_THRESHOLD) {
      loadMoreDatesAfter();
    }
  }, [minLoadedOffset, maxLoadedOffset, loadMoreDatesBefore, loadMoreDatesAfter]);

  // Scroll to specified offset
  const scrollToOffset = (offset: number, animated = true) => {
    if (!scrollViewRef.current) return;
    
    const indexFromStart = offset - minLoadedOffset;
    const scrollX = indexFromStart * ITEM_WIDTH;
    
    scrollViewRef.current.scrollTo({
      x: scrollX,
      animated,
    });
  };

  // Select date by offset
  const selectDateByOffset = (offset: number) => {
    if (isScrolling) return;
    
    setCurrentCenterOffset(offset);
    
    // Use timestamp calculation to avoid month switching issues
    const date = new Date(today.getTime() + (offset * 24 * 60 * 60 * 1000));
    date.setHours(0, 0, 0, 0);
    onDateSelect(date);
    
    scrollToOffset(offset, true);
    checkLoadMore(offset);
  };

  // Handle scroll end
  const handleMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollX = event.nativeEvent.contentOffset.x;
    const indexFromStart = Math.round(scrollX / ITEM_WIDTH);
    const offset = minLoadedOffset + indexFromStart;
    
    selectDateByOffset(offset);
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

  // Render date item
  const renderDateItem = (item: DateItem) => {
    const isSelected = item.offset === currentCenterOffset;
    const isToday = item.offset === 0;
    
    return (
      <TouchableOpacity
        key={item.key}
        style={styles.dateItem}
        onPress={() => selectDateByOffset(item.offset)}
        activeOpacity={0.7}
      >
        <Text style={[
          styles.weekdayText,
          isSelected && styles.selectedText,
        ]}>
          {formatWeekday(item.date)}
        </Text>
        <Text style={[
          styles.dateText,
          isSelected && styles.selectedText,
          isToday && !isSelected && styles.todayText,
        ]}>
          {item.date.getDate()}
        </Text>
      </TouchableOpacity>
    );
  };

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
        {dates.map(renderDateItem)}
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