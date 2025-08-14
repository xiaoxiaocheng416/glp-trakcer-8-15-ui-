/**
 * PhotoViewer - 照片查看组件
 * 负责显示照片、质量切换、加载状态
 */

import React from 'react';
import {
  View,
  Image,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Typography } from '../ui';
import { theme } from '../../constants/theme';
import { Photo } from '../../services/PhotoStorageService';

interface PhotoViewerProps {
  photo: Photo | null;
  imageQuality: 'preview' | 'full';
  isLoading?: boolean;
  style?: any;
}

export const PhotoViewer: React.FC<PhotoViewerProps> = ({
  photo,
  imageQuality,
  isLoading = false,
  style,
}) => {
  if (!photo) return null;

  const imageUri = imageQuality === 'full' ? photo.fullUri : photo.previewUri;

  return (
    <View style={[styles.container, style]}>
      <Image 
        source={{ uri: imageUri }}
        style={styles.photo}
        resizeMode="cover"
      />
      
      {/* Date label overlay */}
      <View style={styles.dateOverlay}>
        <Typography variant="caption" style={{ color: '#fff', fontWeight: '500' }}>
          {new Date(photo.date).toLocaleDateString()}
        </Typography>
      </View>
      
      {/* Loading indicator */}
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    borderRadius: theme.borderRadius.md,
  },
  photo: {
    width: '100%',
    height: '100%',
    borderRadius: theme.borderRadius.md,
  },
  dateOverlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
});