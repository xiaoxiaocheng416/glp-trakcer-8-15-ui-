/**
 * PhotoCapture - 照片拍摄组件
 * 负责相机权限、拍照、照片处理和保存
 */

import React, { useState } from 'react';
import {
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  View,
  StyleSheet,
} from 'react-native';
import { Camera } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { Typography } from '../ui';
import { theme } from '../../constants/theme';
import { PhotoStorageService, Photo } from '../../services/PhotoStorageService';

interface PhotoCaptureProps {
  currentWeight: number;
  onPhotoTaken: (photo: Photo) => void;
  hasPhotos: boolean;
  style?: any;
}

export const PhotoCapture: React.FC<PhotoCaptureProps> = ({
  currentWeight,
  onPhotoTaken,
  hasPhotos,
  style,
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const takePhoto = async () => {
    try {
      // Haptic feedback on button press
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      
      // Request camera permission
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Camera permission is required to take photos.');
        return;
      }

      setIsLoading(true);

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.9,
      });

      if (!result.canceled && result.assets[0]) {
        // Save photo in three levels
        const newPhoto = await PhotoStorageService.savePhotoThreeLevels(
          result.assets[0].uri, 
          currentWeight
        );
        
        // Success haptic feedback
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        
        // Notify parent component
        onPhotoTaken(newPhoto);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo. Please try again.');
      console.error('Take photo error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TouchableOpacity 
      style={[styles.cameraButton, style]} 
      onPress={takePhoto}
      disabled={isLoading}
    >
      {isLoading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} />
      ) : (
        <>
          <Camera size={48} color={theme.colors.textTertiary} />
          <Typography variant="body" color="tertiary" style={{ marginTop: 10 }}>
            {!hasPhotos ? 'Take your first photo' : 'No photo for this date'}
          </Typography>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cameraButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});