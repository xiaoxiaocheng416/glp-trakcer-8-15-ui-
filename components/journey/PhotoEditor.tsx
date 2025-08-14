/**
 * PhotoEditor - 照片编辑模态框组件
 * 负责编辑照片信息（体重、日期、备注）和删除功能
 */

import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Calendar, Trash2 } from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { Typography } from '../ui';
import { theme } from '../../constants/theme';
import { Photo } from '../../services/PhotoStorageService';

interface PhotoEditorProps {
  visible: boolean;
  photo: Photo | null;
  onClose: () => void;
  onUpdate: (weight: number, date: Date, notes?: string) => Promise<void>;
  onDelete: () => void;
}

export const PhotoEditor: React.FC<PhotoEditorProps> = ({
  visible,
  photo,
  onClose,
  onUpdate,
  onDelete,
}) => {
  const [editWeight, setEditWeight] = useState('');
  const [editDate, setEditDate] = useState(new Date());
  const [editNotes, setEditNotes] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Initialize form values when photo changes
  useEffect(() => {
    if (photo) {
      setEditWeight(photo.weight.toString());
      setEditDate(new Date(photo.date));
      setEditNotes(''); // Notes field could be added to Photo interface if needed
    }
  }, [photo]);

  const handleUpdate = async () => {
    const weight = parseFloat(editWeight);
    if (isNaN(weight) || weight <= 0) {
      Alert.alert('Invalid Weight', 'Please enter a valid weight value.');
      return;
    }
    
    await onUpdate(weight, editDate, editNotes);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Photo?',
      'This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            onDelete();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ],
    );
  };

  if (!photo) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.modalContainer}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContent}
        >
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={onClose}>
              <Typography variant="body" style={{ color: theme.colors.primary }}>
                Cancel
              </Typography>
            </TouchableOpacity>
            <Typography variant="h3">Edit Photo</Typography>
            <TouchableOpacity onPress={handleUpdate}>
              <Typography variant="body" weight="semibold" style={{ color: theme.colors.primary }}>
                Save
              </Typography>
            </TouchableOpacity>
          </View>
          
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Photo Preview */}
            <View style={styles.modalPhotoContainer}>
              <Image 
                source={{ uri: photo.previewUri }}
                style={styles.modalPhoto}
                resizeMode="cover"
              />
            </View>
            
            {/* Edit Form */}
            <View style={styles.modalForm}>
              {/* Weight Input */}
              <View style={styles.formGroup}>
                <Typography variant="caption" color="secondary" style={{ marginBottom: 8 }}>
                  Weight
                </Typography>
                <TextInput
                  style={styles.formInput}
                  value={editWeight}
                  onChangeText={setEditWeight}
                  placeholder="Enter weight"
                  keyboardType="decimal-pad"
                />
              </View>
              
              {/* Date Picker */}
              <View style={styles.formGroup}>
                <Typography variant="caption" color="secondary" style={{ marginBottom: 8 }}>
                  Date
                </Typography>
                <TouchableOpacity
                  style={styles.formInput}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Typography variant="body">
                    {format(editDate, 'MMM dd, yyyy')}
                  </Typography>
                  <Calendar size={20} color={theme.colors.textSecondary} />
                </TouchableOpacity>
              </View>
              
              {/* Notes Input */}
              <View style={styles.formGroup}>
                <Typography variant="caption" color="secondary" style={{ marginBottom: 8 }}>
                  Notes (optional)
                </Typography>
                <TextInput
                  style={[styles.formInput, styles.notesInput]}
                  value={editNotes}
                  onChangeText={setEditNotes}
                  placeholder="Add notes..."
                  multiline
                  numberOfLines={3}
                />
              </View>
              
              {/* Divider */}
              <View style={styles.divider} />
              
              {/* Delete Button */}
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={handleDelete}
              >
                <Trash2 size={20} color={theme.colors.danger} />
                <Typography variant="body" style={{ color: theme.colors.danger }}>
                  Delete Photo
                </Typography>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
        
        {/* Date Picker Modal */}
        {showDatePicker && (
          <DateTimePicker
            value={editDate}
            mode="date"
            display="default"
            onChange={(event, selectedDate) => {
              setShowDatePicker(false);
              if (selectedDate) {
                setEditDate(selectedDate);
              }
            }}
          />
        )}
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.card,
  },
  modalContent: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md2,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalPhotoContainer: {
    alignItems: 'center',
    padding: theme.spacing.md2,
  },
  modalPhoto: {
    width: 200,
    height: 200,
    borderRadius: theme.borderRadius.md,
  },
  modalForm: {
    padding: theme.spacing.md2,
  },
  formGroup: {
    marginBottom: theme.spacing.md2,
  },
  formInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.sm + 4,
    fontSize: theme.fontSize.base,
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notesInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.md2,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm + 4,
    gap: theme.spacing.sm,
  },
});