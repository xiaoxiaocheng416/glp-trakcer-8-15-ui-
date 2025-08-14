/**
 * PhotoStorageService - 照片存储管理服务
 * 负责所有照片文件的存储、删除、三级处理等操作
 */

import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'react-native';

// Photo storage directories
const PHOTO_DIR = FileSystem.documentDirectory + 'photos/';
const THUMBNAIL_DIR = PHOTO_DIR + 'thumbnails/';
const PREVIEW_DIR = PHOTO_DIR + 'previews/';
const FULL_DIR = PHOTO_DIR + 'full/';

// Storage key for AsyncStorage
const STORAGE_KEY = 'journey_photos';

// Photo interface
export interface Photo {
  id: string;
  date: string;
  weight: number;
  thumbnailUri: string;
  previewUri: string;
  fullUri: string;
}

export class PhotoStorageService {
  /**
   * Initialize photo directories
   * Creates all necessary directories for three-level photo storage
   */
  static async initializeDirectories(): Promise<void> {
    try {
      await FileSystem.makeDirectoryAsync(PHOTO_DIR, { intermediates: true });
      await FileSystem.makeDirectoryAsync(THUMBNAIL_DIR, { intermediates: true });
      await FileSystem.makeDirectoryAsync(PREVIEW_DIR, { intermediates: true });
      await FileSystem.makeDirectoryAsync(FULL_DIR, { intermediates: true });
    } catch (error) {
      // Directories might already exist, ignore error
      console.log('Directories initialization:', error);
    }
  }

  /**
   * Three-level photo save system
   * Creates thumbnail (100x100), preview (400x400), and full (1024x1024) versions
   */
  static async savePhotoThreeLevels(originalUri: string, currentWeight: number): Promise<Photo> {
    const photoId = Date.now().toString();
    const timestamp = new Date().toISOString();
    
    // Save thumbnail (100x100)
    const thumbnailResult = await ImageManipulator.manipulateAsync(
      originalUri,
      [{ resize: { width: 100, height: 100 } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
    );
    const thumbnailUri = THUMBNAIL_DIR + `${photoId}_thumb.jpg`;
    await FileSystem.moveAsync({
      from: thumbnailResult.uri,
      to: thumbnailUri
    });

    // Save preview (400x400)
    const previewResult = await ImageManipulator.manipulateAsync(
      originalUri,
      [{ resize: { width: 400, height: 400 } }],
      { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
    );
    const previewUri = PREVIEW_DIR + `${photoId}_preview.jpg`;
    await FileSystem.moveAsync({
      from: previewResult.uri,
      to: previewUri
    });

    // Save full (1024x1024)
    const fullResult = await ImageManipulator.manipulateAsync(
      originalUri,
      [{ resize: { width: 1024, height: 1024 } }],
      { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG }
    );
    const fullUri = FULL_DIR + `${photoId}_full.jpg`;
    await FileSystem.moveAsync({
      from: fullResult.uri,
      to: fullUri
    });

    const photo: Photo = {
      id: photoId,
      date: timestamp,
      weight: currentWeight,
      thumbnailUri,
      previewUri,
      fullUri,
    };

    return photo;
  }

  /**
   * Delete photo files from storage
   * Removes all three versions of a photo
   */
  static async deletePhotoFiles(photo: Photo): Promise<void> {
    try {
      await FileSystem.deleteAsync(photo.thumbnailUri, { idempotent: true });
      await FileSystem.deleteAsync(photo.previewUri, { idempotent: true });
      await FileSystem.deleteAsync(photo.fullUri, { idempotent: true });
    } catch (err) {
      console.log('Error deleting photo files:', err);
    }
  }

  /**
   * Load photos from AsyncStorage
   */
  static async loadPhotos(): Promise<Photo[]> {
    try {
      const storedPhotos = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedPhotos) {
        const parsedPhotos = JSON.parse(storedPhotos);
        
        // Preload thumbnails for quick display
        parsedPhotos.forEach((photo: Photo) => {
          Image.prefetch(photo.thumbnailUri);
        });
        
        return parsedPhotos;
      }
      return [];
    } catch (error) {
      console.error('Error loading photos:', error);
      return [];
    }
  }

  /**
   * Save photos to AsyncStorage
   */
  static async savePhotos(photos: Photo[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
    } catch (error) {
      console.error('Error saving photos:', error);
      throw error;
    }
  }

  /**
   * Preload thumbnails for better performance
   */
  static async preloadThumbnails(photos: Photo[]): Promise<void> {
    const promises = photos.map(photo => Image.prefetch(photo.thumbnailUri));
    await Promise.all(promises);
  }

  /**
   * Get storage info (for debugging and monitoring)
   */
  static async getStorageInfo(): Promise<{
    totalPhotos: number;
    storageUsed: number;
    directories: {
      thumbnails: number;
      previews: number;
      full: number;
    };
  }> {
    try {
      const photos = await this.loadPhotos();
      const thumbnailInfo = await FileSystem.getInfoAsync(THUMBNAIL_DIR);
      const previewInfo = await FileSystem.getInfoAsync(PREVIEW_DIR);
      const fullInfo = await FileSystem.getInfoAsync(FULL_DIR);

      return {
        totalPhotos: photos.length,
        storageUsed: 0, // Would need to calculate from file sizes
        directories: {
          thumbnails: thumbnailInfo.exists ? 1 : 0,
          previews: previewInfo.exists ? 1 : 0,
          full: fullInfo.exists ? 1 : 0,
        }
      };
    } catch (error) {
      console.error('Error getting storage info:', error);
      return {
        totalPhotos: 0,
        storageUsed: 0,
        directories: {
          thumbnails: 0,
          previews: 0,
          full: 0,
        }
      };
    }
  }

  /**
   * Clear all photos (use with caution!)
   */
  static async clearAllPhotos(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      await FileSystem.deleteAsync(PHOTO_DIR, { idempotent: true });
      await this.initializeDirectories();
    } catch (error) {
      console.error('Error clearing photos:', error);
      throw error;
    }
  }
}

// Export Photo type for use in other modules
export type { Photo as PhotoType };