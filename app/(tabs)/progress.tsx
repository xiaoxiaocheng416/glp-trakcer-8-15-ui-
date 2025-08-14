import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from 'react-native';
import { GlobalDateHeader } from '../../components/DatePicker';
import { useStore } from '../../stores/useStore';
import { theme } from '../../constants/theme';
import { format, addWeeks } from 'date-fns';
import { Calendar, TrendingDown, Scale, ChevronRight, Camera } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Card, Typography } from '../../components/ui';

export default function ProgressScreen() {
  const router = useRouter();
  const {
    user,
    weightRecords,
    selectedDate,
    setSelectedDate,
    getJourneyDays,
    getTotalWeightLost,
    getLatestPhoto,
    getStartWeight,
    getWeightForDate,
  } = useStore();

  // Filter records up to selected date first
  const recordsUpToSelectedDate = weightRecords.filter(record => 
    new Date(record.date) <= selectedDate
  );
  
  // Calculate stats based on selected date
  const journeyDays = getJourneyDays(selectedDate);
  const weightLost = getTotalWeightLost(selectedDate);
  
  // Get weight for the selected date or closest previous record
  const currentWeight = recordsUpToSelectedDate.length > 0 
    ? recordsUpToSelectedDate[0].weight 
    : 0;
  
  const latestPhoto = getLatestPhoto(selectedDate);
  
  // Get recent 7 weights up to selected date for mini chart
  const recentWeights = recordsUpToSelectedDate.slice(0, 7).reverse();
  const hasWeightData = recentWeights.length > 0;
  
  // Calculate chart bounds
  const weightValues = recentWeights.map(w => w.weight);
  const maxWeight = hasWeightData ? Math.max(...weightValues) : 180;
  const minWeight = hasWeightData ? Math.min(...weightValues) : 160;
  const range = maxWeight - minWeight || 20;

  // Use unified getStartWeight function from store
  const startWeight = getStartWeight();
  const goalWeight = user?.goalWeight || (startWeight ? startWeight - 20 : null);
  
  // Get weight up to selected date for progress calculation
  const progressCurrentWeight = recordsUpToSelectedDate.length > 0 
    ? recordsUpToSelectedDate[0].weight  // Already sorted desc
    : null;
  
  const totalToLose = (startWeight && goalWeight) ? startWeight - goalWeight : 0;
  const alreadyLost = (startWeight && progressCurrentWeight) ? startWeight - progressCurrentWeight : 0;
  const progressPercent = totalToLose > 0 
    ? Math.min(100, Math.max(0, Math.round((alreadyLost / totalToLose) * 100)))
    : 0;
  
  // Dynamic dates based on user data
  const startDate = user?.startDate 
    ? format(new Date(user.startDate), 'MMM d, yyyy')
    : format(new Date(), 'MMM d, yyyy');
  
  // Calculate estimated completion date
  const estimatedDate = (() => {
    if (!goalWeight || !progressCurrentWeight || progressCurrentWeight <= goalWeight) {
      return "Goal Reached!";
    }
    
    // Simple estimation: assume 1lb loss per week
    const weeklyLoss = 1.0;
    const remainingWeight = progressCurrentWeight - goalWeight;
    const weeksNeeded = Math.ceil(remainingWeight / weeklyLoss);
    const estimated = addWeeks(new Date(), weeksNeeded);
    
    return format(estimated, 'MMM d, yyyy');
  })();

  // Navigation handlers
  const handleMyJourneyPress = () => {
    router.push('/(stack)/my-journey');
  };

  const handleWeightProgressPress = () => {
    router.push('/(stack)/weight-management');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header with date picker */}
        <GlobalDateHeader
          variant="title"
          title="Progress Tracker"
          selectedDate={selectedDate}
          onDateSelect={setSelectedDate}
        />
        
        <View style={styles.contentContainer}>
          {/* Stats Card - Core metrics */}
          <Card variant="elevated" style={styles.statsCard}>
            <View style={styles.statItem}>
              <Calendar size={20} color={theme.colors.primary} />
              <Typography variant="h2" weight="bold" style={{ marginTop: theme.spacing.sm, marginBottom: 2 }}>
                {journeyDays || 0}
              </Typography>
              <Typography variant="caption" color="secondary">Days</Typography>
            </View>
            
            <View style={styles.statDivider} />
            
            <View style={styles.statItem}>
              <TrendingDown size={20} color={theme.colors.success} />
              <Typography variant="h2" weight="bold" style={{ marginTop: theme.spacing.sm, marginBottom: 2, color: theme.colors.success }}>
                {weightLost > 0 ? weightLost.toFixed(1) : '0.0'}
              </Typography>
              <Typography variant="caption" color="secondary">lbs Lost</Typography>
            </View>
            
            <View style={styles.statDivider} />
            
            <View style={styles.statItem}>
              <Scale size={20} color={theme.colors.text} />
              <Typography variant="h2" weight="bold" style={{ marginTop: theme.spacing.sm, marginBottom: 2 }}>
                {currentWeight > 0 ? currentWeight.toFixed(1) : '--'}
              </Typography>
              <Typography variant="caption" color="secondary">Current</Typography>
            </View>
          </Card>

          {/* My Journey Card - Photo & Data */}
          <TouchableOpacity
            style={styles.journeyCard}
            activeOpacity={0.7}
            onPress={handleMyJourneyPress}
          >
            <View style={styles.journeyHeader}>
              <Typography variant="h3" weight="semibold">My Journey</Typography>
              <ChevronRight size={22} color={theme.colors.primary} />
            </View>
            
            <View style={styles.journeyContent}>
              {/* Left: Photo Section (40%) */}
              <View style={styles.photoSection}>
                {latestPhoto ? (
                  <Image 
                    source={{ uri: latestPhoto.uri }}
                    style={styles.photo}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.noPhoto}>
                    <Camera size={28} color={theme.colors.textSecondary} />
                    <Typography variant="caption" color="secondary" style={{ marginTop: theme.spacing.sm }}>
                      No Photo
                    </Typography>
                  </View>
                )}
              </View>
              
              {/* Right: Data Section (60%) */}
              <View style={styles.dataSection}>
                <View style={styles.dataCard}>
                  <Typography variant="caption" weight="bold" style={styles.dataLabel}>
                    DATE
                  </Typography>
                  <Typography variant="body" weight="semibold">
                    {latestPhoto ? format(latestPhoto.date, 'MMM d, yyyy') : '--'}
                  </Typography>
                </View>
                
                <View style={[styles.dataCard, { marginTop: theme.spacing.sm }]}>
                  <Typography variant="caption" weight="bold" style={styles.dataLabel}>
                    WEIGHT
                  </Typography>
                  <Typography variant="body" weight="semibold">
                    {latestPhoto?.weight ? `${latestPhoto.weight.toFixed(1)} lbs` : '--'}
                  </Typography>
                </View>
              </View>
            </View>
          </TouchableOpacity>

          {/* Weight Progress Card - Timeline Progress */}
          <TouchableOpacity
            style={styles.weightCard}
            activeOpacity={0.7}
            onPress={handleWeightProgressPress}
          >
            {/* Header Row */}
            <View style={styles.timelineHeader}>
              <Typography variant="body" weight="semibold">🎯 Timeline</Typography>
              <View style={styles.estimatedBadge}>
                <Typography variant="caption" weight="medium" color="secondary">
                  Est. {estimatedDate}
                </Typography>
              </View>
            </View>

            {/* Progress Section */}
            <View style={styles.progressSection}>
              {/* Weight Values Row */}
              <View style={styles.weightValuesRow}>
                <View style={styles.weightItem}>
                  <Typography variant="body" weight="medium" color="secondary">
                    {startWeight ? `${startWeight.toFixed(1)}lbs` : '--'}
                  </Typography>
                </View>
                <View style={styles.weightItem}>
                  <Typography variant="body" weight="bold">
                    {progressCurrentWeight ? `${progressCurrentWeight.toFixed(1)}lbs` : '--'}
                  </Typography>
                </View>
                <View style={styles.weightItem}>
                  <Typography variant="body" weight="semibold" style={{ color: theme.colors.success }}>
                    {goalWeight ? `${goalWeight.toFixed(1)}lbs` : '--'}
                  </Typography>
                </View>
              </View>

              {/* Progress Bar */}
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBarBackground} />
                <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
                
                {/* Progress Dots */}
                <View style={[styles.progressDot, styles.startDot]} />
                <View style={[styles.progressDot, styles.currentDot, { left: `${progressPercent}%` }]} />
                <View style={[styles.progressDot, styles.endDot]} />
              </View>

              {/* Date Labels Row */}
              <View style={styles.dateLabelsRow}>
                <Typography variant="caption" color="secondary">
                  {startDate}
                </Typography>
                <Typography variant="caption" weight="semibold">
                  Today
                </Typography>
                <Typography variant="caption" color="secondary">
                  {estimatedDate}
                </Typography>
              </View>

              {/* Progress Percentage */}
              <Typography 
                variant="body" 
                weight="semibold" 
                style={{ 
                  textAlign: 'center',
                  color: theme.colors.primary,
                  marginTop: theme.spacing.md
                }}
              >
                {progressPercent}% Progress
              </Typography>
            </View>
          </TouchableOpacity>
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
  contentContainer: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  
  // Stats Card Styles
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.lg,
    minHeight: 110,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: theme.colors.border,
  },
  
  // My Journey Card Styles
  journeyCard: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.lg,
    minHeight: 220,
    ...theme.shadows.md,
  },
  journeyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  journeyContent: {
    flexDirection: 'row',
    flex: 1,
  },
  photoSection: {
    width: '42%',
    aspectRatio: 0.75,
    marginRight: theme.spacing.md,
  },
  photo: {
    width: '100%',
    height: '100%',
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.border,
  },
  noPhoto: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
  },
  dataSection: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.sm,
  },
  dataCard: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    minHeight: 62,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  dataLabel: {
    letterSpacing: 0.6,
    marginBottom: theme.spacing.xs,
    color: theme.colors.textSecondary,
  },
  
  // Weight Progress Card Styles
  weightCard: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.md,
    minHeight: 160,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  estimatedBadge: {
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
  },
  progressSection: {
    flex: 1,
  },
  weightValuesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  weightItem: {
    alignItems: 'center',
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: 3,
    position: 'relative',
    marginVertical: theme.spacing.md,
  },
  progressBarBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: 3,
  },
  progressBarFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: 6,
    backgroundColor: theme.colors.primary,
    borderRadius: 3,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.colors.card,
    borderWidth: 2,
    position: 'absolute',
    top: -3,
  },
  startDot: {
    left: -1,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary,
  },
  currentDot: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary,
    transform: [{ translateX: -6 }],
  },
  endDot: {
    right: -1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
  },
  dateLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.sm,
  },
});