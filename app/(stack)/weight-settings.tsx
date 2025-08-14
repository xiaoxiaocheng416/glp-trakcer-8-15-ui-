import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { ArrowLeft, Calendar } from 'lucide-react-native';
import { router } from 'expo-router';
import { theme } from '../../constants/theme';
import { useStore } from '../../stores/useStore';
import { format, addWeeks } from 'date-fns';
import Slider from '@react-native-community/slider';
import { Button, Card, Typography } from '../../components/ui';

export default function WeightSettingsScreen() {
  const { user, updateUser, weightRecords, getStartWeight } = useStore();
  
  const startWeight = getStartWeight();
  const [goalWeight, setGoalWeight] = useState(
    user?.goalWeight?.toString() || (startWeight ? (startWeight - 10).toString() : '')
  );
  const [weeklyPace, setWeeklyPace] = useState(1.0); // lbs per week
  
  // Calculate statistics
  const currentWeight = weightRecords.length > 0 
    ? weightRecords[weightRecords.length - 1].weight 
    : 0;
    
  const totalToLose = currentWeight - parseFloat(goalWeight);
  const weeksToGoal = totalToLose > 0 ? Math.ceil(totalToLose / weeklyPace) : 0;
  const estimatedDate = addWeeks(new Date(), weeksToGoal);
  
  const handleSaveSettings = async () => {
    const goal = parseFloat(goalWeight);
    if (goal > 44 && goal < 660 && (currentWeight === 0 || goal < currentWeight)) {
      await updateUser({ goalWeight: goal });
      Alert.alert('Success', 'Goal weight updated successfully');
      router.back();
    } else {
      Alert.alert('Invalid Goal', 'Please enter a valid goal weight');
    }
  };
  
  // Calculate progress percentage for visualization
  const progressPercent = startWeight && parseFloat(goalWeight) 
    ? ((startWeight - currentWeight) / (startWeight - parseFloat(goalWeight))) * 100
    : 0;
  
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
        <Typography variant="h3">Weight Goal</Typography>
        <View style={{ width: 40 }} />
      </View>
      
      <ScrollView style={styles.content}>
        {/* Timeline Visualization */}
        <Card variant="elevated" style={{ marginBottom: theme.spacing.md }}>
          <Typography variant="body" weight="semibold" style={{ marginBottom: theme.spacing.md }}>
            Timeline Visualization
          </Typography>
          <View style={styles.timeline}>
            <View style={styles.timelineBar}>
              <View 
                style={[
                  styles.timelineProgress, 
                  { width: `${Math.min(100, Math.max(0, progressPercent))}%` }
                ]} 
              />
              <View 
                style={[
                  styles.timelineMarker, 
                  { left: `${Math.min(100, Math.max(0, progressPercent))}%` }
                ]} 
              />
            </View>
            <View style={styles.timelineLabels}>
              <View style={styles.timelineLabel}>
                <Typography variant="body" weight="semibold">
                  {startWeight ? `${startWeight} lbs` : '--'}
                </Typography>
                <Typography variant="caption" color="secondary">Start</Typography>
              </View>
              <View style={styles.timelineLabel}>
                <Typography variant="body" weight="semibold">
                  {currentWeight.toFixed(1)} lbs
                </Typography>
                <Typography variant="caption" color="secondary">Current</Typography>
              </View>
              <View style={styles.timelineLabel}>
                <Typography variant="body" weight="semibold">
                  {goalWeight} lbs
                </Typography>
                <Typography variant="caption" color="secondary">Goal</Typography>
              </View>
            </View>
          </View>
        </Card>
        
        {/* Current Status */}
        <Card variant="elevated" style={{ marginBottom: theme.spacing.md }}>
          <Typography variant="body" weight="semibold" style={{ marginBottom: theme.spacing.md }}>
            Current Status
          </Typography>
          <View style={styles.statusRow}>
            <View style={styles.statusItem}>
              <Typography variant="caption" color="secondary" style={{ marginBottom: theme.spacing.xs }}>
                Current Weight
              </Typography>
              <Typography variant="h3" weight="semibold">
                {currentWeight.toFixed(1)} lbs
              </Typography>
            </View>
            <View style={styles.statusItem}>
              <Typography variant="caption" color="secondary" style={{ marginBottom: theme.spacing.xs }}>
                Lost So Far
              </Typography>
              <Typography variant="h3" weight="semibold">
                {startWeight ? (startWeight - currentWeight).toFixed(1) : '0'} lbs
              </Typography>
            </View>
          </View>
        </Card>
        
        {/* Goal Setting */}
        <Card variant="elevated" style={{ marginBottom: theme.spacing.md }}>
          <Typography variant="body" weight="semibold" style={{ marginBottom: theme.spacing.md }}>
            Goal Weight
          </Typography>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={goalWeight}
              onChangeText={setGoalWeight}
              keyboardType="decimal-pad"
              placeholder="Enter goal weight"
            />
            <Typography variant="body" color="secondary" style={{ marginLeft: theme.spacing.sm }}>
              lbs
            </Typography>
          </View>
        </Card>
        
        {/* Weekly Pace */}
        <Card variant="elevated" style={{ marginBottom: theme.spacing.md }}>
          <Typography variant="body" weight="semibold" style={{ marginBottom: theme.spacing.md }}>
            Weekly Pace
          </Typography>
          <View style={styles.paceInfo}>
            <Typography variant="h3">🚶</Typography>
            <Typography variant="body" weight="semibold">
              {weeklyPace.toFixed(1)} lbs/week
            </Typography>
            <Typography variant="h3">🏃</Typography>
          </View>
          <Slider
            style={styles.slider}
            minimumValue={0.2}
            maximumValue={3.0}
            value={weeklyPace}
            onValueChange={setWeeklyPace}
            minimumTrackTintColor={theme.colors.primary}
            maximumTrackTintColor={theme.colors.border}
            thumbTintColor={theme.colors.primary}
          />
          <View style={styles.paceLabels}>
            <Typography variant="caption" color="secondary">Slow (0.2 lbs)</Typography>
            <Typography variant="caption" color="secondary">Fast (3.0 lbs)</Typography>
          </View>
        </Card>
        
        {/* Estimated Date */}
        <Card variant="elevated" style={{ 
          marginBottom: theme.spacing.lg, 
          flexDirection: 'row', 
          alignItems: 'center', 
          gap: theme.spacing.md 
        }}>
          <Calendar size={24} color={theme.colors.primary} />
          <View style={{ flex: 1 }}>
            <Typography variant="caption" color="secondary" style={{ marginBottom: theme.spacing.xs }}>
              Estimated Goal Date
            </Typography>
            <Typography variant="body" weight="semibold">
              {format(estimatedDate, 'MMMM d, yyyy')}
            </Typography>
            <Typography variant="caption" color="secondary" style={{ marginTop: theme.spacing.xs }}>
              ({weeksToGoal} weeks from now)
            </Typography>
          </View>
        </Card>
        
        {/* Save Button */}
        <Button 
          variant="primary" 
          onPress={handleSaveSettings}
          style={{ marginBottom: theme.spacing.xl }}
        >
          Save Settings
        </Button>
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
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backButton: {
    padding: theme.spacing.sm,
  },
  content: {
    flex: 1,
    padding: theme.spacing.md,
  },
  
  // Timeline styles (minimal, keeping animation logic)
  timeline: {
    marginBottom: theme.spacing.sm,
  },
  timelineBar: {
    height: 8,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
    marginBottom: theme.spacing.lg,
    position: 'relative',
  },
  timelineProgress: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: theme.colors.primary,
    borderRadius: 4,
  },
  timelineMarker: {
    position: 'absolute',
    top: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.colors.primary,
    borderWidth: 3,
    borderColor: theme.colors.card,
    marginLeft: -10,
  },
  timelineLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timelineLabel: {
    alignItems: 'center',
  },
  
  // Status row
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusItem: {
    flex: 1,
  },
  
  // Input container
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
  },
  input: {
    flex: 1,
    fontSize: theme.fontSize['2xl'],
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.primary,
    paddingVertical: theme.spacing.sm,
  },
  
  // Pace info
  paceInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  paceLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.sm,
  },
});