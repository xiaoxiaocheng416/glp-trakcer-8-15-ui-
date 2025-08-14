/**
 * PhotoTimeline - 照片时间轴组件
 * 负责显示照片缩略图时间轴、日期标记和滚动交互
 */

import React, { useRef, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Camera } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { Typography } from '../ui';
import { theme } from '../../constants/theme';
import { Photo } from '../../services/PhotoStorageService';
import { format, differenceInDays } from 'date-fns';

const { width: screenWidth } = Dimensions.get('window');
const MARKER_WIDTH = 80;
const CENTER_POSITION = screenWidth / 2;

interface TimelineItem {
  index: number;
  photo: Photo;
  dayNumber: number;
  displayDay: string;
  displayDate: string;
  position: number;
}

interface PhotoTimelineProps {
  photos: Photo[];
  currentPhotoIndex: number;
  userStartDate?: string;
  onPhotoSelect: (index: number) => void;
  onScroll: (index: number) => void;
  onScrollEnd: (index: number) => void;
}

export const PhotoTimeline: React.FC<PhotoTimelineProps> = ({
  photos,
  currentPhotoIndex,
  userStartDate,
  onPhotoSelect,
  onScroll,
  onScrollEnd,
}) => {
  const timelineScrollRef = useRef<ScrollView>(null);
  const previousIndex = useRef(0);
  const [scrollX, setScrollX] = React.useState(0);

  // Build timeline data
  const timelineData = React.useMemo((): TimelineItem[] => {
    if (photos.length === 0) return [];
    
    const startDate = userStartDate 
      ? new Date(userStartDate) 
      : new Date(photos[0].date);
    
    return photos.map((photo, index) => {
      const photoDate = new Date(photo.date);
      const dayNumber = Math.max(1, differenceInDays(photoDate, startDate) + 1);
      
      return {
        index,
        photo,
        dayNumber,
        displayDay: `Day ${dayNumber}`,
        displayDate: format(photoDate, 'MMM d'),
        position: index * MARKER_WIDTH,
      };
    });
  }, [photos, userStartDate]);

  // Scroll timeline to current photo
  useEffect(() => {
    if (timelineScrollRef.current && photos.length > 0) {
      setTimeout(() => {
        const targetX = currentPhotoIndex * MARKER_WIDTH;
        timelineScrollRef.current?.scrollTo({ x: targetX, animated: false });
      }, 100);
    }
  }, [photos.length, currentPhotoIndex]);

  // Handle timeline scroll
  const handleTimelineScroll = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    setScrollX(offsetX);
    
    // Calculate current photo index based on scroll position
    const index = Math.round(offsetX / MARKER_WIDTH);
    const validIndex = Math.max(0, Math.min(index, photos.length - 1));
    
    if (validIndex !== currentPhotoIndex && validIndex < photos.length) {
      // Haptic feedback on change
      if (validIndex !== previousIndex.current) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        previousIndex.current = validIndex;
      }
      
      onScroll(validIndex);
    }
  };
  
  // Handle scroll end with snap
  const handleScrollEnd = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / MARKER_WIDTH);
    const validIndex = Math.max(0, Math.min(index, photos.length - 1));
    
    onScrollEnd(validIndex);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  // Handle day marker press
  const handleDayMarkerPress = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPhotoSelect(index);
    
    // Scroll to the selected position
    if (timelineScrollRef.current) {
      const targetX = index * MARKER_WIDTH;
      timelineScrollRef.current.scrollTo({ x: targetX, animated: true });
    }
  };

  if (photos.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyTimeline}>
          <Camera size={32} color={theme.colors.textTertiary} />
          <Typography variant="body" color="tertiary" style={{ marginTop: 8 }}>
            Start your journey
          </Typography>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Fixed Center Indicator */}
      <View style={styles.centerIndicator}>
        <View style={styles.centerLine} />
        <View style={styles.centerDot} />
      </View>
      
      {/* Scrollable Timeline Ruler */}
      <ScrollView
        ref={timelineScrollRef}
        horizontal
        scrollEventThrottle={16}
        onScroll={handleTimelineScroll}
        onScrollEndDrag={handleScrollEnd}
        onMomentumScrollEnd={handleScrollEnd}
        snapToInterval={MARKER_WIDTH}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.timelineScroll,
          { width: photos.length * MARKER_WIDTH + screenWidth }
        ]}
      >
        {/* Leading padding to center first item */}
        <View style={{ width: CENTER_POSITION }} />
        
        {/* Day Markers with photos attached */}
        {timelineData.map((item, index) => {
          const distance = Math.abs(scrollX - (index * MARKER_WIDTH));
          const isActive = index === currentPhotoIndex;
          const isNear = distance < MARKER_WIDTH * 2;
          
          return (
            <TouchableOpacity
              key={item.photo.id}
              style={styles.dayMarker}
              onPress={() => handleDayMarkerPress(index)}
              activeOpacity={0.7}
            >
              {/* Day Label */}
              <Typography 
                variant={isActive ? "body" : "caption"}
                weight={isActive ? "bold" : "semibold"}
                style={[
                  { color: isActive ? '#007AFF' : theme.colors.textSecondary },
                  !isNear && { opacity: 0.3 }
                ]}
              >
                {item.displayDay}
              </Typography>
              
              {/* Date Label */}
              <Typography 
                variant="caption"
                style={[
                  { color: isActive ? '#007AFF' : theme.colors.textTertiary, marginBottom: 8 },
                  !isNear && { opacity: 0 }
                ]}
              >
                {item.displayDate}
              </Typography>
              
              {/* Photo Thumbnail */}
              <View style={[
                styles.timelineThumbnail,
                isActive && styles.timelineThumbnailActive
              ]}>
                <Image 
                  source={{ uri: item.photo.thumbnailUri }}
                  style={styles.timelineThumbnailImage}
                />
              </View>
              
              {/* Tick Mark */}
              <View style={[
                styles.tickMark,
                isActive && styles.tickMarkActive
              ]} />
            </TouchableOpacity>
          );
        })}
        
        {/* Trailing padding to center last item */}
        <View style={{ width: CENTER_POSITION }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: theme.colors.background,
  },
  
  // Center indicator (fixed)
  centerIndicator: {
    position: 'absolute',
    top: 0,
    left: '50%',
    marginLeft: -1,
    zIndex: 10,
    height: 120,
    alignItems: 'center',
  },
  centerLine: {
    width: 2,
    height: 120,
    backgroundColor: '#007AFF',
  },
  centerDot: {
    position: 'absolute',
    top: 84,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#007AFF',
  },
  
  // Timeline scroll container
  timelineScroll: {
    alignItems: 'flex-start',
  },
  
  // Day marker container
  dayMarker: {
    width: MARKER_WIDTH,
    height: 120,
    alignItems: 'center',
    paddingTop: 8,
  },
  
  // Timeline thumbnail
  timelineThumbnail: {
    width: 40,
    height: 40,
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: 8,
    opacity: 0.7,
  },
  timelineThumbnailActive: {
    width: 48,
    height: 48,
    borderColor: '#007AFF',
    opacity: 1,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  timelineThumbnailImage: {
    width: '100%',
    height: '100%',
  },
  
  // Tick marks
  tickMark: {
    width: 1,
    height: 15,
    backgroundColor: theme.colors.textLight,
  },
  tickMarkActive: {
    width: 2,
    height: 20,
    backgroundColor: '#007AFF',
  },
  
  // Empty timeline
  emptyTimeline: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});