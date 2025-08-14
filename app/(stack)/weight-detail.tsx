import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  ScrollView,
  Platform,
} from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { theme } from '../../constants/theme';
import { useStore } from '../../stores/useStore';
import { format } from 'date-fns';
import { Button, Card, Typography } from '../../components/ui';

export default function WeightDetailScreen() {
  const { recordId } = useLocalSearchParams<{ recordId: string }>();
  const { weightRecords, updateWeightRecord, deleteWeightRecord } = useStore();
  
  // Find the record
  const record = weightRecords.find(r => r.id === recordId);
  
  // State
  const [weight, setWeight] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // Initialize with record data
  useEffect(() => {
    if (record) {
      setWeight(record.weight.toString());
      setSelectedDate(new Date(record.date));
    } else if (recordId) {
      // Invalid record ID
      Alert.alert('Error', 'Weight record not found', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    }
  }, [record, recordId]);
  
  // Handle number pad input
  const handleNumberPress = (num: string) => {
    if (num === '←') {
      setWeight(weight.slice(0, -1));
    } else if (num === '.') {
      if (!weight.includes('.')) {
        setWeight(weight + '.');
      }
    } else {
      // Limit to reasonable weight range
      const newWeight = weight + num;
      const weightValue = parseFloat(newWeight);
      if (weightValue <= 660 || newWeight.endsWith('.')) {
        setWeight(newWeight);
      }
    }
  };
  
  // Validate weight
  const isValidWeight = () => {
    const weightValue = parseFloat(weight);
    return !isNaN(weightValue) && weightValue >= 44 && weightValue <= 660;
  };
  
  // Handle save
  const handleSave = async () => {
    if (!isValidWeight()) {
      Alert.alert('Invalid Weight', 'Please enter a weight between 44 and 660 lbs');
      return;
    }
    
    if (record) {
      await updateWeightRecord(record.id, parseFloat(weight), selectedDate);
      router.back();
    }
  };
  
  // Handle delete
  const handleDelete = () => {
    Alert.alert(
      'Delete Weight Record',
      `Are you sure you want to delete ${parseFloat(weight).toFixed(1)} lbs?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            if (record) {
              await deleteWeightRecord(record.id);
              router.back();
            }
          }
        }
      ]
    );
  };
  
  // Handle date change
  const onDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setSelectedDate(selectedDate);
    }
  };
  
  if (!record) {
    return null;
  }
  
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Typography variant="h3">Weight Detail</Typography>
        </View>
        <View style={styles.headerRightPlaceholder} />
      </View>
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Date Picker Section */}
        <Card style={styles.dateSection}>
          <TouchableOpacity 
            style={styles.dateButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Typography variant="caption">Date</Typography>
            <Typography variant="body" style={styles.dateValue}>
              {format(selectedDate, 'EEEE, MMMM d, yyyy')}
            </Typography>
            <Typography variant="caption" style={{ color: theme.colors.primary, fontStyle: 'italic' }}>Tap to change</Typography>
          </TouchableOpacity>
          
          {showDatePicker && (
            <View style={styles.datePickerContainer}>
              {Platform.OS === 'ios' && (
                <View style={styles.datePickerHeader}>
                  <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                    <Text style={styles.datePickerDone}>Done</Text>
                  </TouchableOpacity>
                </View>
              )}
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onDateChange}
                maximumDate={new Date()}
                style={styles.datePicker}
              />
            </View>
          )}
        </Card>
        
        {/* Weight Display */}
        <View style={styles.weightDisplay}>
          <Typography variant="caption" style={styles.weightLabel}>current weight</Typography>
          <Typography variant="display" style={styles.weightValue}>
            {weight || '0'} lbs
          </Typography>
        </View>
        
        {/* Number Pad */}
        <View style={styles.numberPad}>
          {[
            ['7', '8', '9'],
            ['4', '5', '6'],
            ['1', '2', '3'],
            ['.', '0', '←']
          ].map((row, rowIndex) => (
            <View key={rowIndex} style={styles.numberRow}>
              {row.map((num) => (
                <TouchableOpacity
                  key={num}
                  style={styles.numberButton}
                  onPress={() => handleNumberPress(num)}
                >
                  <Text style={styles.numberText}>{num}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </View>
        
        {/* Actions */}
        <View style={styles.actions}>
          <Button
            variant="primary"
            size="large"
            onPress={handleSave}
            disabled={!isValidWeight()}
            fullWidth
          >
            Done
          </Button>
          
          <Button
            variant="ghost"
            size="medium"
            onPress={handleDelete}
            fullWidth
            style={{ color: theme.colors.danger }}
          >
            Delete
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    position: 'relative',
  },
  backButton: {
    padding: theme.spacing.xs,
    zIndex: 1,
  },
  headerTitleContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  headerRightPlaceholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  
  // Date Section
  dateSection: {
    marginBottom: theme.spacing.xl,
  },
  dateButton: {
    alignItems: 'center',
  },
  dateValue: {
    marginVertical: theme.spacing.xs,
  },
  datePickerContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.sm,
    overflow: 'hidden',
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
  datePickerDone: {
    fontSize: 17,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  datePicker: {
    height: 120,
  },
  
  // Weight Display
  weightDisplay: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl * 2,
  },
  weightLabel: {
    marginBottom: theme.spacing.xs,
  },
  weightValue: {
    marginTop: theme.spacing.xs,
  },
  
  // Number Pad
  numberPad: {
    marginBottom: theme.spacing.xl * 2,
  },
  numberRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: theme.spacing.sm,
  },
  numberButton: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  numberText: {
    fontSize: 28,
    fontWeight: '500',
    color: theme.colors.text,
  },
  
  // Actions
  actions: {
    gap: theme.spacing.md,
  },
});