import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  Pressable,
  Alert,
} from 'react-native';
import { ConcentrationRing } from '../../components/ConcentrationRing';
import { GlobalDateHeader } from '../../components/DatePicker';
import { TodaysLogCard } from '../../components/TodaysLogCard';
import { useStore } from '../../stores/useStore';
import { theme } from '../../constants/theme';
import { format, formatDistanceToNow } from 'date-fns';
import { Calendar, Smile, Frown, Meh, Heart, Zap, AlertCircle, Syringe } from 'lucide-react-native';
import { Button, Card, Typography } from '../../components/ui';

const moodEmojis = [
  { mood: 'great', emoji: '😄', icon: Heart, color: theme.colors.success },
  { mood: 'good', emoji: '😊', icon: Smile, color: theme.colors.info },
  { mood: 'okay', emoji: '😐', icon: Meh, color: theme.colors.warning },
  { mood: 'tired', emoji: '😴', icon: Zap, color: theme.colors.textSecondary },
  { mood: 'bad', emoji: '😔', icon: Frown, color: theme.colors.danger },
];

// Helper function to check if a date is today
const isDateToday = (date: Date): boolean => {
  const today = new Date();
  return date.getDate() === today.getDate() &&
         date.getMonth() === today.getMonth() &&
         date.getFullYear() === today.getFullYear();
};

export default function HomeScreen() {
  const [moodModalVisible, setMoodModalVisible] = useState(false);
  const [sideEffectModalVisible, setSideEffectModalVisible] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [selectedSeverity, setSelectedSeverity] = useState<'mild' | 'moderate' | 'severe'>('mild');
  const [realtimeUpdate, setRealtimeUpdate] = useState(0); // Force re-render for real-time updates
  
  const {
    user,
    selectedDate,
    setSelectedDate,
    getCurrentConcentration,
    getConcentrationForDate,
    getRemainingMgForDate,
    getTotalInjectedMg,
    getCurrentMgAndPercentage,
    getMoodForDate,
    getJourneyDays,
    getTotalWeightLost,
    getNextInjectionDate,
    getLastInjection,
    addMoodRecord,
    moodRecords,
    addSideEffect,
    getSideEffectForDate,
    sideEffects,
    weightRecords,
  } = useStore();

  // Check if viewing today
  const isViewingToday = isDateToday(selectedDate);
  
  // Get concentration data based on whether viewing today or a specific date
  const concentrationData = isViewingToday 
    ? getCurrentMgAndPercentage() 
    : {
        remainingMg: parseFloat(getRemainingMgForDate(selectedDate).toFixed(2)),
        percentage: Math.round((getRemainingMgForDate(selectedDate) / getTotalInjectedMg(selectedDate)) * 100) || 0
      };

  // Real-time updates for today only
  useEffect(() => {
    if (!isViewingToday) return;
    
    const interval = setInterval(() => {
      setRealtimeUpdate(prev => prev + 1); // Trigger re-render
    }, 60000); // Update every minute
    
    return () => clearInterval(interval);
  }, [isViewingToday]);
  const journeyDays = getJourneyDays();
  const weightLost = getTotalWeightLost();
  const nextInjectionDate = getNextInjectionDate();
  const lastInjection = getLastInjection();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const handleMoodSelect = async (mood: any) => {
    await addMoodRecord(mood, selectedDate);
    setMoodModalVisible(false);
  };

  const selectedMood = getMoodForDate(selectedDate);
  const selectedSideEffect = getSideEffectForDate(selectedDate);

  const sideEffectOptions = [
    { id: 'nausea', label: 'Nausea', emoji: '😵' },
    { id: 'fatigue', label: 'Fatigue', emoji: '😴' },
    { id: 'constipation', label: 'Constipation', emoji: '🤢' },
    { id: 'headache', label: 'Headache', emoji: '🤕' },
    { id: 'none', label: 'None', emoji: '✅' },
  ];

  const handleSideEffectSave = async () => {
    if (selectedSymptoms.length === 0) {
      Alert.alert('Please select at least one symptom');
      return;
    }
    await addSideEffect(
      selectedSymptoms as any,
      selectedSeverity,
      undefined,
      selectedDate
    );
    setSideEffectModalVisible(false);
    setSelectedSymptoms([]);
    setSelectedSeverity('mild');
  };

  const toggleSymptom = (symptom: string) => {
    if (symptom === 'none') {
      setSelectedSymptoms(['none']);
    } else {
      setSelectedSymptoms(prev => {
        const filtered = prev.filter(s => s !== 'none');
        if (filtered.includes(symptom)) {
          return filtered.filter(s => s !== symptom);
        }
        return [...filtered, symptom];
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
      >
        <GlobalDateHeader
          variant="greeting"
          userName={user?.name || 'User'}
          greeting={getGreeting()}
          selectedDate={selectedDate}
          onDateSelect={setSelectedDate}
        />
        
        <View style={styles.contentContainer}>

        <Card variant="elevated" style={{ alignItems: 'center', marginBottom: theme.spacing.lg }}>
          <View style={styles.concentrationHeader}>
            <Syringe size={24} color={theme.colors.primary} />
            <Typography variant="h3" style={{ marginLeft: theme.spacing.sm }}>
              Medication Level
            </Typography>
          </View>
          
          <ConcentrationRing 
            remainingMg={concentrationData.remainingMg} 
            percentage={concentrationData.percentage} 
          />
          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Typography variant="h2" weight="bold">{journeyDays}</Typography>
              <Typography variant="caption" color="secondary">Journey Days</Typography>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Typography variant="h2" weight="bold">{weightLost}</Typography>
              <Typography variant="caption" color="secondary">lbs Lost</Typography>
            </View>
          </View>
        </Card>

        {nextInjectionDate && (
          <Card variant="elevated" style={{ marginBottom: theme.spacing.lg }}>
            <TouchableOpacity activeOpacity={0.8}>
              <View style={styles.injectionHeader}>
                <Calendar size={24} color={theme.colors.primary} />
                <Typography variant="h3" style={{ marginLeft: theme.spacing.sm }}>Next Injection</Typography>
              </View>
              <Typography variant="h2" weight="bold" style={{ color: theme.colors.primary, marginBottom: theme.spacing.xs }}>
                {format(nextInjectionDate, 'EEEE, MMMM d')}
              </Typography>
              <Typography variant="body" color="secondary">
                {formatDistanceToNow(nextInjectionDate, { addSuffix: true })}
              </Typography>
              {lastInjection && (
                <View style={styles.doseInfo}>
                  <Typography variant="body" color="secondary">Current dose: </Typography>
                  <Typography variant="body" weight="semibold">{lastInjection.dose}mg</Typography>
                </View>
              )}
            </TouchableOpacity>
          </Card>
        )}

        <TodaysLogCard
          selectedDate={selectedDate}
        />

        <Card variant="elevated" style={{ marginBottom: theme.spacing.lg }}>
          <TouchableOpacity 
            activeOpacity={0.8}
            onPress={() => setMoodModalVisible(true)}
          >
            <Typography variant="h3" style={{ marginBottom: theme.spacing.md }}>How are you feeling today?</Typography>
            {selectedMood ? (
              <View style={styles.selectedMood}>
                <Typography style={{ fontSize: 48, lineHeight: 56, marginBottom: theme.spacing.sm }}>
                  {moodEmojis.find(m => m.mood === selectedMood.mood)?.emoji}
                </Typography>
                <Typography variant="body" style={{ color: theme.colors.success }}>Mood recorded</Typography>
              </View>
            ) : (
              <View style={styles.moodPrompt}>
                <View style={styles.moodEmojiRow}>
                  {moodEmojis.map((item) => (
                    <Typography key={item.mood} style={{ fontSize: 24, lineHeight: 32, marginHorizontal: theme.spacing.xs }}>
                      {item.emoji}
                    </Typography>
                  ))}
                </View>
                <Typography variant="caption" color="secondary">Tap to record</Typography>
              </View>
            )}
          </TouchableOpacity>
        </Card>

        <Card variant="elevated" style={{ marginBottom: theme.spacing.lg }}>
          <TouchableOpacity 
            activeOpacity={0.8}
            onPress={() => setSideEffectModalVisible(true)}
          >
            <View style={styles.sideEffectHeader}>
              <AlertCircle size={20} color={theme.colors.warning} />
              <Typography variant="h3" style={{ marginLeft: theme.spacing.sm }}>Any side effects today?</Typography>
            </View>
            {selectedSideEffect ? (
              <View style={styles.sideEffectRecorded}>
                <Typography variant="body" color="secondary">
                  {selectedSideEffect.symptoms.includes('none') 
                    ? '✅ No side effects' 
                    : `Recorded: ${selectedSideEffect.symptoms.join(', ')}`
                  }
                </Typography>
                {!selectedSideEffect.symptoms.includes('none') && (
                  <Typography variant="caption" style={{ color: theme.colors.warning, marginTop: theme.spacing.xs }}>
                    Severity: {selectedSideEffect.severity}
                  </Typography>
                )}
              </View>
            ) : (
              <View style={styles.sideEffectPrompt}>
                <View style={styles.sideEffectEmojiRow}>
                  {sideEffectOptions.slice(0, 4).map((item) => (
                    <Typography key={item.id} style={{ fontSize: 24, lineHeight: 32, marginHorizontal: theme.spacing.sm }}>
                      {item.emoji}
                    </Typography>
                  ))}
                </View>
                <Typography variant="caption" color="secondary">Tap to record</Typography>
              </View>
            )}
          </TouchableOpacity>
        </Card>

        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={moodModalVisible}
        onRequestClose={() => setMoodModalVisible(false)}
      >
        <Pressable 
          style={styles.modalOverlay} 
          onPress={() => setMoodModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Typography variant="h2" weight="bold" style={{ textAlign: 'center', marginBottom: theme.spacing.lg }}>How are you feeling?</Typography>
            <View style={styles.moodGrid}>
              {moodEmojis.map((item) => (
                <TouchableOpacity
                  key={item.mood}
                  style={[styles.moodOption, { borderColor: item.color }]}
                  onPress={() => handleMoodSelect(item.mood)}
                >
                  <Typography style={{ fontSize: 36, lineHeight: 44, marginBottom: theme.spacing.xs }}>{item.emoji}</Typography>
                  <Typography variant="caption">
                    {item.mood.charAt(0).toUpperCase() + item.mood.slice(1)}
                  </Typography>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Pressable>
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={sideEffectModalVisible}
        onRequestClose={() => setSideEffectModalVisible(false)}
      >
        <Pressable 
          style={styles.modalOverlay} 
          onPress={() => setSideEffectModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Typography variant="h2" weight="bold" style={{ textAlign: 'center', marginBottom: theme.spacing.lg }}>Side Effects</Typography>
            
            <Typography variant="body" weight="semibold" style={{ marginBottom: theme.spacing.md, marginTop: theme.spacing.md }}>Select symptoms:</Typography>
            <View style={styles.symptomsGrid}>
              {sideEffectOptions.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.symptomOption,
                    selectedSymptoms.includes(item.id) && styles.symptomSelected
                  ]}
                  onPress={() => toggleSymptom(item.id)}
                >
                  <Typography style={{ fontSize: 20, lineHeight: 28, marginRight: theme.spacing.xs }}>{item.emoji}</Typography>
                  <Typography 
                    variant="caption"
                    weight={selectedSymptoms.includes(item.id) ? 'semibold' : 'regular'}
                    style={{ color: selectedSymptoms.includes(item.id) ? theme.colors.primary : theme.colors.text }}
                  >
                    {item.label}
                  </Typography>
                </TouchableOpacity>
              ))}
            </View>

            {selectedSymptoms.length > 0 && !selectedSymptoms.includes('none') && (
              <>
                <Typography variant="body" weight="semibold" style={{ marginBottom: theme.spacing.md, marginTop: theme.spacing.md }}>Severity:</Typography>
                <View style={styles.severityRow}>
                  {(['mild', 'moderate', 'severe'] as const).map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={[
                        styles.severityOption,
                        selectedSeverity === level && styles.severitySelected
                      ]}
                      onPress={() => setSelectedSeverity(level)}
                    >
                      <Typography 
                        variant="caption"
                        weight={selectedSeverity === level ? 'semibold' : 'regular'}
                        style={{ color: selectedSeverity === level ? theme.colors.warning : theme.colors.text }}
                      >
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </Typography>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <Button 
              variant="primary"
              onPress={handleSideEffectSave}
              style={{ marginTop: theme.spacing.lg }}
            >
              Save
            </Button>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contentContainer: {
    padding: theme.spacing.md,
  },
  concentrationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    alignSelf: 'stretch',
  },
  stats: {
    flexDirection: 'row',
    marginTop: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'space-evenly',
    width: '100%',
    paddingHorizontal: theme.spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: theme.colors.border,
  },
  injectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  doseInfo: {
    flexDirection: 'row',
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
  },
  selectedMood: {
    alignItems: 'center',
  },
  moodPrompt: {
    alignItems: 'center',
  },
  moodEmojiRow: {
    flexDirection: 'row',
    marginBottom: theme.spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay + '88',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    paddingBottom: theme.spacing.xxl,
  },
  moodGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  moodOption: {
    alignItems: 'center',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
  },
  sideEffectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  sideEffectRecorded: {
    alignItems: 'center',
  },
  sideEffectPrompt: {
    alignItems: 'center',
  },
  sideEffectEmojiRow: {
    flexDirection: 'row',
    marginBottom: theme.spacing.sm,
  },
  symptomsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  symptomOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  symptomSelected: {
    backgroundColor: theme.colors.primary + '15',
    borderColor: theme.colors.primary,
  },
  severityRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  severityOption: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  severitySelected: {
    backgroundColor: theme.colors.warning + '15',
    borderColor: theme.colors.warning,
  },
});