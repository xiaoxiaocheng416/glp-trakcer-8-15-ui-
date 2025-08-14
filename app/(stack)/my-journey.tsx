import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
} from 'react-native';
import { ArrowLeft, Edit3 } from 'lucide-react-native';
import { router } from 'expo-router';
import { theme } from '../../constants/theme';
import { useStore } from '../../stores/useStore';
import { format } from 'date-fns';
import Svg, { Path, Circle, Text as SvgText, Line } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { Button, Card, Typography } from '../../components/ui';
import { withErrorBoundary } from '../../components/ErrorBoundary';
import { PhotoStorageService, Photo } from '../../services/PhotoStorageService';
import { PhotoCapture, PhotoViewer, PhotoEditor, PhotoTimeline } from '../../components/journey';

const { width: screenWidth } = Dimensions.get('window');
const PHOTO_SIZE = screenWidth - 40;
const MARKER_WIDTH = 80; // Width for each day marker
const CENTER_POSITION = screenWidth / 2;

function MyJourneyScreen() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [imageQuality, setImageQuality] = useState<'preview' | 'full'>('preview');
  const [isSliding, setIsSliding] = useState(false);
  
  const weightRecords = useStore((state) => state.weightRecords) || [];
  const user = useStore((state) => state.user);
  const preloadedImages = useRef<Set<string>>(new Set());
  
  // Edit Modal state
  const [showEditModal, setShowEditModal] = useState(false);

  // Initialize directories on mount
  useEffect(() => {
    const init = async () => {
      await PhotoStorageService.initializeDirectories();
      const loadedPhotos = await PhotoStorageService.loadPhotos();
      setPhotos(loadedPhotos);
    };
    init();
  }, []);
  

  // Smart preloading
  useEffect(() => {
    if (photos.length === 0) return;
    
    const preloadRange = 2; // Preload ±2 photos
    const indices: number[] = [];
    
    for (let i = -preloadRange; i <= preloadRange; i++) {
      const index = currentPhotoIndex + i;
      if (index >= 0 && index < photos.length) {
        indices.push(index);
      }
    }
    
    // Preload preview images
    indices.forEach(index => {
      const uri = photos[index].previewUri;
      if (!preloadedImages.current.has(uri)) {
        Image.prefetch(uri).then(() => {
          preloadedImages.current.add(uri);
        });
      }
    });
    
    // Load full resolution for current photo when not sliding
    if (!isSliding && photos[currentPhotoIndex]) {
      const fullUri = photos[currentPhotoIndex].fullUri;
      if (!preloadedImages.current.has(fullUri)) {
        Image.prefetch(fullUri).then(() => {
          preloadedImages.current.add(fullUri);
        });
      }
    }
  }, [currentPhotoIndex, photos, isSliding]);


  
  // Open edit modal for current photo
  const openEditModal = () => {
    if (photos.length === 0) return;
    setShowEditModal(true);
  };
  
  // Update photo information
  const handleUpdatePhoto = async (weight: number, date: Date, notes?: string) => {
    try {
      const updatedPhotos = [...photos];
      updatedPhotos[currentPhotoIndex] = {
        ...updatedPhotos[currentPhotoIndex],
        weight: weight,
        date: date.toISOString(),
      };
      
      // Sort by date after update
      updatedPhotos.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      
      setPhotos(updatedPhotos);
      await PhotoStorageService.savePhotos(updatedPhotos);
      setShowEditModal(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to update photo information');
      console.error('Update photo error:', error);
    }
  };
  
  // Delete photo handler
  const handleDeletePhoto = async () => {
    try {
      const photoToDelete = photos[currentPhotoIndex];
      
      // Delete image files
      await PhotoStorageService.deletePhotoFiles(photoToDelete);
      
      // Remove from array
      const updatedPhotos = photos.filter((_, index) => index !== currentPhotoIndex);
      
      // Adjust current index if needed
      if (currentPhotoIndex >= updatedPhotos.length && updatedPhotos.length > 0) {
        setCurrentPhotoIndex(updatedPhotos.length - 1);
      } else if (updatedPhotos.length === 0) {
        setCurrentPhotoIndex(0);
      }
      
      setPhotos(updatedPhotos);
      await PhotoStorageService.savePhotos(updatedPhotos);
      setShowEditModal(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to delete photo');
      console.error('Delete photo error:', error);
    }
  };


  // Handle photo taken from PhotoCapture component
  const handlePhotoTaken = async (newPhoto: Photo) => {
    const updatedPhotos = [...photos, newPhoto];
    setPhotos(updatedPhotos);
    setCurrentPhotoIndex(updatedPhotos.length - 1);
    await PhotoStorageService.savePhotos(updatedPhotos);
  };



  // Handle day marker press
  const handleDayMarkerPress = (index: number) => {
    setCurrentPhotoIndex(index);
    setIsSliding(false);
    setImageQuality('full');
  };


  // Generate SVG path for weight curve
  const generateWeightCurve = () => {
    if (photos.length === 0) return '';
    
    const chartWidth = screenWidth - 70; // Account for padding
    const chartHeight = 50; // Usable height for curve
    const points = photos.map((photo, index) => {
      const x = (index / Math.max(photos.length - 1, 1)) * chartWidth;
      
      // Normalize weight to chart height
      const minWeight = Math.min(...photos.map(p => p.weight));
      const maxWeight = Math.max(...photos.map(p => p.weight));
      const range = maxWeight - minWeight || 1;
      const y = chartHeight - ((photo.weight - minWeight) / range) * chartHeight;
      
      return { x, y };
    });

    // Create smooth curve path
    if (points.length === 1) {
      return `M ${points[0].x} ${points[0].y}`;
    }

    let path = `M ${points[0].x} ${points[0].y}`;
    
    for (let i = 1; i < points.length; i++) {
      const cp1x = points[i - 1].x + (points[i].x - points[i - 1].x) / 3;
      const cp1y = points[i - 1].y;
      const cp2x = points[i].x - (points[i].x - points[i - 1].x) / 3;
      const cp2y = points[i].y;
      
      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${points[i].x} ${points[i].y}`;
    }
    
    return path;
  };

  // Get current point position on curve
  const getCurrentPoint = () => {
    if (photos.length === 0) return { x: 0, y: 25 };
    
    const chartWidth = screenWidth - 70;
    const chartHeight = 50;
    const x = (currentPhotoIndex / Math.max(photos.length - 1, 1)) * chartWidth;
    
    const minWeight = Math.min(...photos.map(p => p.weight));
    const maxWeight = Math.max(...photos.map(p => p.weight));
    const range = maxWeight - minWeight || 1;
    const currentWeight = photos[currentPhotoIndex]?.weight || minWeight;
    const y = chartHeight - ((currentWeight - minWeight) / range) * chartHeight;
    
    return { x, y };
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.innerContainer}>
        {/* Layer 1: Navigation Bar - Fixed 60px */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Typography variant="h3">My Journey</Typography>
          <View style={styles.headerRight}>
            <Typography variant="body" color="secondary">
              Day {currentPhotoIndex + 1}
            </Typography>
            {photos.length > 0 && (
              <TouchableOpacity
                style={styles.editButton}
                onPress={openEditModal}
              >
                <Edit3 size={20} color={theme.colors.primary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Layer 2: Photo Section - Square */}
        <View style={styles.photoSection}>
          <View style={styles.photoContainer}>
            {photos.length > 0 && currentPhotoIndex < photos.length ? (
              <PhotoViewer
                photo={photos[currentPhotoIndex]}
                imageQuality={imageQuality}
                isLoading={isLoading}
              />
            ) : (
              <PhotoCapture
                currentWeight={weightRecords.length > 0 ? weightRecords[weightRecords.length - 1].weight : 0}
                onPhotoTaken={handlePhotoTaken}
                hasPhotos={photos.length > 0}
              />
            )}
          </View>
        </View>

        {/* Layer 3: Weight Chart - Fixed 100px */}
        <View style={styles.chartSection}>
          <View style={styles.weightLabels}>
            <Typography variant="body" weight="semibold" style={{ color: '#FF9800' }}>
              {photos.length > 0 && photos[0] ? `${photos[0].weight}kg` : 
               weightRecords.length > 0 ? `${weightRecords[0].weight}kg` : '80kg'}
            </Typography>
            <Typography variant="h3" weight="bold" style={{ color: '#007AFF' }}>
              {photos[currentPhotoIndex]?.weight || '--'}kg
            </Typography>
            <Typography variant="body" style={{ color: theme.colors.textSecondary }}>
              {photos.length > 0 && photos[photos.length - 1] ? 
               `${photos[photos.length - 1].weight}kg` :
               weightRecords.length > 0 ? `${weightRecords[weightRecords.length - 1].weight}kg` : '--kg'}
            </Typography>
          </View>
          
          {/* SVG Weight Curve */}
          {photos.length > 0 ? (
            <Svg 
              width={screenWidth - 70} 
              height={50}
              style={styles.svgChart}
            >
              {/* Grid lines */}
              <Line 
                x1="0" 
                y1="50" 
                x2={screenWidth - 70} 
                y2="50" 
                stroke={theme.colors.border} 
                strokeWidth="1"
              />
              
              {/* Weight curve */}
              <Path
                d={generateWeightCurve()}
                stroke={theme.colors.success}
                strokeWidth="2"
                fill="none"
              />
              
              {/* Start point - Orange */}
              <Circle
                cx={0}
                cy={photos.length > 0 ? getCurrentPoint().y : 25}
                r="4"
                fill="#FF9800"
              />
              
              {/* Current point - Blue (animated) */}
              <Circle
                cx={getCurrentPoint().x}
                cy={getCurrentPoint().y}
                r="5"
                fill="#007AFF"
              />
              
              {/* End point - Gray */}
              {photos.length > 1 && (
                <Circle
                  cx={(screenWidth - 70)}
                  cy={photos.length > 0 ? 
                      50 - ((photos[photos.length - 1].weight - Math.min(...photos.map(p => p.weight))) / 
                            (Math.max(...photos.map(p => p.weight)) - Math.min(...photos.map(p => p.weight)) || 1)) * 50 : 
                      25}
                  r="4"
                  fill={theme.colors.textSecondary}
                />
              )}
            </Svg>
          ) : (
            <View style={styles.emptyChartPlaceholder}>
              <Typography variant="caption" color="tertiary">Weight trend will appear here</Typography>
            </View>
          )}
        </View>

        {/* Layer 4: Timeline Section - Compressed Timeline with Ruler */}
        <PhotoTimeline
          photos={photos}
          currentPhotoIndex={currentPhotoIndex}
          userStartDate={user?.startDate}
          onPhotoSelect={handleDayMarkerPress}
          onScroll={(index) => {
            setCurrentPhotoIndex(index);
            setImageQuality('preview');
          }}
          onScrollEnd={(index) => {
            setCurrentPhotoIndex(index);
            setIsSliding(false);
            setImageQuality('full');
          }}
        />
      </View>
      
      {/* Edit Modal */}
      <PhotoEditor
        visible={showEditModal}
        photo={photos[currentPhotoIndex] || null}
        onClose={() => setShowEditModal(false)}
        onUpdate={handleUpdatePhoto}
        onDelete={handleDeletePhoto}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.card,
  },
  innerContainer: {
    flex: 1,
  },
  
  // Layer 1: Navigation Bar - Fixed 60px
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md2,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
    backgroundColor: theme.colors.card,
  },
  backButton: {
    padding: theme.spacing.sm,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm + 4,
  },
  editButton: {
    padding: theme.spacing.sm,
  },
  
  // Layer 2: Photo Section - Square
  photoSection: {
    padding: theme.spacing.md2,
    alignItems: 'center',
  },
  photoContainer: {
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    backgroundColor: theme.colors.borderLight,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  
  // Layer 3: Weight Chart - Fixed 100px
  chartSection: {
    height: 100,
    marginHorizontal: theme.spacing.md2,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: 15,
  },
  weightLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs + 2,
  },
  svgChart: {
    marginTop: 5,
  },
  emptyChartPlaceholder: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

// Export with error boundary for high-risk component
export default withErrorBoundary(MyJourneyScreen);
