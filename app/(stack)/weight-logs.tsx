import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import { ArrowLeft, TrendingUp, TrendingDown, Trash2, Check } from 'lucide-react-native';
import { router } from 'expo-router';
import { theme } from '../../constants/theme';
import { useStore } from '../../stores/useStore';
import { format, differenceInDays } from 'date-fns';
import { Button, Card, Typography } from '../../components/ui';

export default function WeightLogsScreen() {
  const { weightRecords, deleteWeightRecord, deleteMultipleWeightRecords } = useStore();
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  // Sort records by date (newest first)
  const sortedRecords = [...weightRecords].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  
  // Calculate change from previous weight
  const getWeightChange = (index: number) => {
    if (index >= sortedRecords.length - 1) return null;
    const current = sortedRecords[index].weight;
    const previous = sortedRecords[index + 1].weight;
    return current - previous;
  };
  
  // Handle single deletion
  const handleDelete = (id: string, weight: number) => {
    Alert.alert(
      'Delete Weight Record',
      `Are you sure you want to delete ${weight.toFixed(1)} lbs?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => deleteWeightRecord(id)
        }
      ]
    );
  };
  
  // Handle batch deletion
  const handleBatchDelete = () => {
    Alert.alert(
      `Delete ${selectedIds.size} Records`,
      'This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete All', 
          style: 'destructive',
          onPress: () => {
            deleteMultipleWeightRecords(Array.from(selectedIds));
            setSelectedIds(new Set());
            setIsEditMode(false);
          }
        }
      ]
    );
  };
  
  // Toggle selection
  const toggleSelection = (id: string) => {
    const newSelection = new Set(selectedIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedIds(newSelection);
  };
  
  // Toggle edit mode
  const toggleEditMode = () => {
    if (isEditMode) {
      setSelectedIds(new Set());
    }
    setIsEditMode(!isEditMode);
  };
  
  // Handle long press for quick delete
  const handleLongPress = (item: any) => {
    if (!isEditMode) {
      handleDelete(item.id, item.weight);
    }
  };
  
  const renderWeightItem = ({ item, index }: { item: any; index: number }) => {
    const change = getWeightChange(index);
    const isToday = differenceInDays(new Date(), new Date(item.date)) === 0;
    const isSelected = selectedIds.has(item.id);
    
    return (
      <TouchableOpacity 
        onPress={() => isEditMode ? toggleSelection(item.id) : router.push(`/weight-detail?recordId=${item.id}`)}
        onLongPress={() => handleLongPress(item)}
        activeOpacity={isEditMode ? 0.7 : 0.9}
      >
        <Card 
          variant={isEditMode && isSelected ? 'bordered' : 'default'}
          style={isEditMode && isSelected ? { borderColor: theme.colors.primary, backgroundColor: `${theme.colors.primary}1A` } : {}}
        >
          <View style={styles.cardContent}>
            {isEditMode && (
              <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                {isSelected && <Check size={16} color="#ffffff" />}
              </View>
            )}
            
            <View style={styles.weightContent}>
              <View style={styles.weightInfo}>
                <Typography variant="h3">{item.weight.toFixed(1)} lbs</Typography>
                {change !== null && (
                  <View style={[styles.changeContainer, change > 0 ? styles.gainContainer : styles.lossContainer]}>
                    {change > 0 ? (
                      <TrendingUp size={16} color={theme.colors.danger} />
                    ) : (
                      <TrendingDown size={16} color={theme.colors.success} />
                    )}
                    <Typography 
                      variant="caption" 
                      weight="medium"
                      style={{ color: change > 0 ? theme.colors.danger : theme.colors.success }}
                    >
                      {Math.abs(change).toFixed(1)} lbs
                    </Typography>
                  </View>
                )}
              </View>
              <View style={styles.dateSection}>
                <Typography variant="body" color="secondary">
                  {isToday ? 'Today' : format(new Date(item.date), 'MMM d, yyyy')}
                </Typography>
                {isEditMode && isSelected && (
                  <Trash2 size={18} color={theme.colors.danger} />
                )}
              </View>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };
  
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
            <Typography variant="h3" style={{ textAlign: 'center' }}>All Weight Logs</Typography>
          </View>
          <View style={styles.headerRightContainer}>
            {sortedRecords.length > 0 && (
              <Button
                onPress={toggleEditMode}
                variant="ghost"
                size="sm"
              >
                {isEditMode ? 'Done' : 'Edit'}
              </Button>
            )}
          </View>
        </View>
        
        {/* Help Text */}
        {!isEditMode && sortedRecords.length > 0 && (
          <View style={styles.helpTextContainer}>
            <Typography variant="caption" style={{ textAlign: 'center', fontStyle: 'italic' }}>Tap to edit • Long press to delete</Typography>
          </View>
        )}
        
        {/* Weight List */}
        {sortedRecords.length > 0 ? (
          <>
            <FlatList
              data={sortedRecords}
              renderItem={renderWeightItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={[
                styles.listContainer,
                isEditMode && selectedIds.size > 0 && styles.listWithBottomBar
              ]}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
            
            {/* Batch Delete Button */}
            {isEditMode && selectedIds.size > 0 && (
              <View style={styles.bottomBar}>
                <Button
                  onPress={handleBatchDelete}
                  variant="danger"
                  size="lg"
                  fullWidth
                >
                  <Trash2 size={20} color="#ffffff" style={{ marginRight: 8 }} />
                  <Text style={{ color: '#ffffff', fontSize: theme.fontSize.base, fontWeight: '600' }}>
                    Delete {selectedIds.size} {selectedIds.size === 1 ? 'Item' : 'Items'}
                  </Text>
                </Button>
              </View>
            )}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Typography variant="h3" style={{ marginBottom: 8 }}>No weight records yet</Typography>
            <Typography variant="body" color="secondary">Start tracking your weight progress</Typography>
          </View>
        )}
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.backgroundAlt,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm + 4,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    position: 'relative',
  },
  backButton: {
    padding: 8,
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
  headerRightContainer: {
    marginLeft: 'auto',
  },
  listContainer: {
    padding: theme.spacing.md,
  },
  listWithBottomBar: {
    paddingBottom: 80,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.colors.borderDark,
    marginRight: theme.spacing.sm + 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  weightContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weightInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  lossContainer: {
    backgroundColor: `${theme.colors.success}1A`,
  },
  gainContainer: {
    backgroundColor: `${theme.colors.danger}1A`,
  },
  dateSection: {
    alignItems: 'flex-end',
    gap: 4,
  },
  helpTextContainer: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.borderLight,
  },
  separator: {
    height: theme.spacing.sm + 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingBottom: theme.spacing.xl,
  },
});