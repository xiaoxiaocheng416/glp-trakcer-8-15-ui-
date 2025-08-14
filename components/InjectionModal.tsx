import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { theme } from '../constants/theme';
import { useStore, Injection } from '../stores/useStore';
import { X, Check } from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { Button, Typography } from './ui';

interface InjectionModalProps {
  visible: boolean;
  onClose: () => void;
  editMode?: boolean;
  injectionToEdit?: Injection;
}

const MEDICATIONS = [
  { label: 'Ozempic', value: 'Ozempic' },
  { label: 'Mounjaro', value: 'Mounjaro' },
];

const DOSES = {
  Ozempic: [0.25, 0.5, 1.0, 2.0],
  Mounjaro: [2.5, 5, 7.5, 10, 12.5, 15],
};

const INJECTION_SITES = [
  { label: 'Left Thigh', value: 'leftThigh', area: 'thigh' },
  { label: 'Right Thigh', value: 'rightThigh', area: 'thigh' },
  { label: 'Left Abdomen', value: 'leftAbdomen', area: 'abdomen' },
  { label: 'Right Abdomen', value: 'rightAbdomen', area: 'abdomen' },
  { label: 'Left Arm', value: 'leftArm', area: 'arm' },
  { label: 'Right Arm', value: 'rightArm', area: 'arm' },
];

export const InjectionModal: React.FC<InjectionModalProps> = ({ 
  visible, 
  onClose, 
  editMode = false,
  injectionToEdit 
}) => {
  const { addInjection, updateInjection, getNextInjectionSite, user } = useStore();
  
  // Ensure proper date initialization to avoid 1969 bug
  const initializeDate = () => {
    if (editMode && injectionToEdit) {
      // Ensure the date is valid
      const injDate = injectionToEdit.date instanceof Date 
        ? injectionToEdit.date 
        : new Date(injectionToEdit.date);
      // Check if date is valid
      return isNaN(injDate.getTime()) ? new Date() : injDate;
    }
    return new Date();
  };
  
  const [date, setDate] = useState(initializeDate());
  const [medication, setMedication] = useState<'Ozempic' | 'Mounjaro'>(
    editMode && injectionToEdit 
      ? injectionToEdit.medication 
      : user?.medication || 'Ozempic'
  );
  const [dose, setDose] = useState(
    editMode && injectionToEdit 
      ? injectionToEdit.dose 
      : user?.currentDose || 0.25
  );
  const [site, setSite] = useState(
    editMode && injectionToEdit 
      ? injectionToEdit.site 
      : getNextInjectionSite()
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [notes, setNotes] = useState('');

  const handleSave = async () => {
    if (!medication || !dose || !site) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (editMode && injectionToEdit) {
      // Update existing injection
      await updateInjection(injectionToEdit.id, {
        date,
        medication,
        dose,
        site: site as Injection['site'],
      });
    } else {
      // Create new injection
      await addInjection({
        date,
        medication,
        dose,
        site: site as Injection['site'],
      });
    }

    onClose();
    resetForm();
  };

  const resetForm = () => {
    if (!editMode) {
      setDate(new Date());
      setMedication(user?.medication || 'Ozempic');
      setDose(user?.currentDose || 0.25);
      setSite(getNextInjectionSite());
      setNotes('');
      setShowDatePicker(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={handleClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Typography variant="h2">{editMode ? 'Edit Injection' : 'Log Injection'}</Typography>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <X size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.section}>
              <Typography variant="h4" style={{ marginBottom: theme.spacing.md }}>Date & Time</Typography>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Typography variant="body">
                  {format(date, 'EEEE, MMMM d, yyyy h:mm a')}
                </Typography>
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={date}
                  mode="datetime"
                  display="spinner"
                  // Allow dates from 2020 to 2030 for both historical and future planning
                  minimumDate={new Date(2020, 0, 1)}
                  maximumDate={new Date(2030, 11, 31)}
                  onChange={(event, selectedDate) => {
                    setShowDatePicker(false);
                    if (selectedDate) setDate(selectedDate);
                  }}
                />
              )}
            </View>

            <View style={styles.section}>
              <Typography variant="h4" style={{ marginBottom: theme.spacing.md }}>Medication</Typography>
              <View style={styles.optionRow}>
                {MEDICATIONS.map((med) => (
                  <TouchableOpacity
                    key={med.value}
                    style={[
                      styles.option,
                      medication === med.value && styles.optionSelected,
                    ]}
                    onPress={() => setMedication(med.value as 'Ozempic' | 'Mounjaro')}
                  >
                    <Typography 
                      variant="body"
                      style={[
                        styles.optionText,
                        medication === med.value && styles.optionTextSelected,
                      ]}
                    >
                      {med.label}
                    </Typography>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Typography variant="h4" style={{ marginBottom: theme.spacing.md }}>Dose (mg)</Typography>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.optionRow}>
                  {DOSES[medication].map((d) => (
                    <TouchableOpacity
                      key={d}
                      style={[
                        styles.doseOption,
                        dose === d && styles.optionSelected,
                      ]}
                      onPress={() => setDose(d)}
                    >
                      <Typography
                        variant="body"
                        style={[
                          styles.optionText,
                          dose === d && styles.optionTextSelected,
                        ]}
                      >
                        {d}
                      </Typography>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            <View style={styles.section}>
              <Typography variant="h4" style={{ marginBottom: theme.spacing.md }}>Injection Site</Typography>
              <View style={styles.siteGrid}>
                {INJECTION_SITES.map((s) => (
                  <TouchableOpacity
                    key={s.value}
                    style={[
                      styles.siteOption,
                      site === s.value && styles.siteOptionSelected,
                    ]}
                    onPress={() => setSite(s.value)}
                  >
                    <View style={styles.siteIcon}>
                      <View
                        style={[
                          styles.siteDot,
                          site === s.value && styles.siteDotSelected,
                        ]}
                      />
                    </View>
                    <Typography
                      variant="caption"
                      style={[
                        styles.siteText,
                        site === s.value && styles.siteTextSelected,
                      ]}
                    >
                      {s.label}
                    </Typography>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Typography variant="h4" style={{ marginBottom: theme.spacing.md }}>Notes (Optional)</Typography>
              <TextInput
                style={styles.notesInput}
                value={notes}
                onChangeText={setNotes}
                placeholder="Any side effects or observations..."
                placeholderTextColor={theme.colors.textLight}
                multiline
                numberOfLines={3}
              />
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Button
              variant="secondary"
              size="lg"
              onPress={handleClose}
              style={{ flex: 1, minHeight: 56 }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="lg"
              onPress={handleSave}
              icon={<Check size={20} color="#fff" />}
              style={{ flex: 1, minHeight: 56, marginLeft: 12 }}
            >
              {editMode ? 'Update' : 'Save'}
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    maxHeight: '90%',
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  closeButton: {
    padding: theme.spacing.xs,
  },
  section: {
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  dateButton: {
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  optionRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  option: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  doseOption: {
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
    marginRight: theme.spacing.sm,
  },
  optionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '10',
  },
  optionText: {},
  optionTextSelected: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  siteGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  siteOption: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
  },
  siteOptionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary + '10',
  },
  siteIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
  },
  siteDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.colors.border,
  },
  siteDotSelected: {
    backgroundColor: theme.colors.primary,
  },
  siteText: {},
  siteTextSelected: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  notesInput: {
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    fontSize: theme.fontSize.base,
    color: theme.colors.text,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
  },
});