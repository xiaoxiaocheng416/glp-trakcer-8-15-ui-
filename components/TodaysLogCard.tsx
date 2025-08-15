import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  LayoutAnimation,
} from 'react-native';
import { 
  Heart, 
  AlertCircle, 
  Scale 
} from 'lucide-react-native';
import { format } from 'date-fns';
import { Card, Typography } from './ui';
import { theme } from '../constants/theme';
import { useStore } from '../stores/useStore';

export interface TodaysLogCardProps {
  selectedDate: Date;
}

interface LogItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  status: 'recorded' | 'empty';
}

const LogItem: React.FC<LogItemProps> = ({ icon, label, value, status }) => (
  <View style={styles.logItem}>
    {icon}
    <View style={styles.logItemContent}>
      <Typography variant="body" color={status === 'empty' ? 'secondary' : 'primary'}>
        {label}: {value}
      </Typography>
    </View>
  </View>
);

export const TodaysLogCard: React.FC<TodaysLogCardProps> = ({
  selectedDate,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // 直接订阅Store数据，确保实时更新
  const mood = useStore(state => state.getMoodForDate(selectedDate));
  const sideEffect = useStore(state => state.getSideEffectForDate(selectedDate));
  const weight = useStore(state => state.getWeightForDate(selectedDate));

  // Check if any records exist for today
  const hasAnyRecords = mood !== null || sideEffect !== null || weight !== null;

  // Format data for display (只显示三项：Mood、Side Effects、Weight)
  const formatLogData = () => {
    const items: Array<{
      icon: React.ReactNode;
      label: string;
      value: string;
      status: 'recorded' | 'empty';
    }> = [];

    // Mood
    if (mood) {
      const moodEmojis = {
        great: '😄',
        good: '😊',
        okay: '😐',
        tired: '😴',
        bad: '😔',
      };
      items.push({
        icon: <Heart size={20} color={theme.colors.success} />,
        label: 'Mood',
        value: `${mood.mood.charAt(0).toUpperCase() + mood.mood.slice(1)} ${moodEmojis[mood.mood as keyof typeof moodEmojis]}`,
        status: 'recorded',
      });
    } else {
      items.push({
        icon: <Heart size={20} color={theme.colors.textSecondary} />,
        label: 'Mood',
        value: 'Not recorded',
        status: 'empty',
      });
    }

    // Side Effects
    if (sideEffect) {
      const symptomsText = sideEffect.symptoms.includes('none') 
        ? 'No side effects' 
        : `${sideEffect.severity} ${sideEffect.symptoms.join(', ')}`;
      items.push({
        icon: <AlertCircle size={20} color={theme.colors.warning} />,
        label: 'Side Effects',
        value: symptomsText,
        status: 'recorded',
      });
    } else {
      items.push({
        icon: <AlertCircle size={20} color={theme.colors.textSecondary} />,
        label: 'Side Effects',
        value: 'Not recorded',
        status: 'empty',
      });
    }

    // Weight
    if (weight) {
      items.push({
        icon: <Scale size={20} color={theme.colors.info} />,
        label: 'Weight',
        value: `${weight.weight} lbs`,
        status: 'recorded',
      });
    } else {
      items.push({
        icon: <Scale size={20} color={theme.colors.textSecondary} />,
        label: 'Weight',
        value: 'Not recorded',
        status: 'empty',
      });
    }

    return items;
  };

  const logItems = formatLogData();

  // Toggle function with animation
  const toggleExpanded = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsExpanded(!isExpanded);
  };

  return (
    <Card variant="elevated" style={styles.container}>
      {/* Header */}
      <TouchableOpacity onPress={toggleExpanded} activeOpacity={0.8}>
        <View style={styles.logHeader}>
          <Typography variant="h3">Today's Log</Typography>
          <Typography variant="caption" color="secondary">
            {isExpanded ? 'see less' : 'see more'}
          </Typography>
        </View>
      </TouchableOpacity>

      {/* Expanded Content */}
      {isExpanded && (
        <View style={styles.logContent}>
          {hasAnyRecords ? (
            <>
              {logItems.map((item, index) => (
                <LogItem
                  key={index}
                  icon={item.icon}
                  label={item.label}
                  value={item.value}
                  status={item.status}
                />
              ))}
            </>
          ) : (
            <View style={styles.emptyState}>
              <Typography variant="body" color="secondary" align="center">
                No records for today yet
              </Typography>
              <Typography variant="caption" color="secondary" align="center" style={styles.emptyStateSubtext}>
                Start by recording your mood or any side effects
              </Typography>
            </View>
          )}
        </View>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.lg,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  logContent: {
    gap: theme.spacing.sm,
  },
  logItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  logItemContent: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
  },
  emptyStateSubtext: {
    marginTop: theme.spacing.xs,
  },
});