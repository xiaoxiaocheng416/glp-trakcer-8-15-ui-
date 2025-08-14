import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  Pressable,
  Alert,
  Dimensions,
} from 'react-native';
import { ArrowLeft, Plus, TrendingDown, Calendar, Target, Activity, X, Check } from 'lucide-react-native';
import { router } from 'expo-router';
import { theme } from '../../constants/theme';
import { useStore } from '../../stores/useStore';
import { differenceInDays, format } from 'date-fns';
import Svg, { Path, Line, Circle, Text as SvgText } from 'react-native-svg';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Button, Card, Typography } from '../../components/ui';

const { width: screenWidth } = Dimensions.get('window');

export default function WeightManagementScreen() {
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [inputWeight, setInputWeight] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [modalView, setModalView] = useState<'weight' | 'date'>('weight'); // Toggle between weight and date views
  const [tempDate, setTempDate] = useState(new Date());
  
  // Get data from store
  const { 
    weightRecords, 
    user, 
    addWeightRecord,
    getStartWeight,
  } = useStore();
  
  // Calculate statistics
  const journeyDays = useMemo(() => {
    if (!user?.startDate) return 0;
    return differenceInDays(new Date(), new Date(user.startDate));
  }, [user?.startDate]);
  
  const startWeight = getStartWeight();
  
  const weightLost = useMemo(() => {
    if (!startWeight || weightRecords.length === 0) {
      return 0;
    }
    const sortedRecords = [...weightRecords].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    const latestWeight = sortedRecords[0]?.weight || startWeight;
    return (startWeight - latestWeight).toFixed(1);
  }, [startWeight, weightRecords]);
  
  const progress = useMemo(() => {
    if (!startWeight) return 0;
    // Using a default goal of 10lbs if not set
    const goalWeight = user?.goalWeight || (startWeight - 10);
    const goal = startWeight - goalWeight;
    const lost = typeof weightLost === 'string' ? parseFloat(weightLost) : weightLost;
    return goal > 0 ? Math.min(100, Math.round((lost / goal) * 100)) : 0;
  }, [startWeight, user?.goalWeight, weightLost]);
  
  // Get recent weights for chart (last 7 entries)
  const chartData = useMemo(() => {
    if (weightRecords.length === 0) return [];
    const sorted = [...weightRecords].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    return sorted.slice(-7);
  }, [weightRecords]);
  
  // Generate SVG path for weight chart
  const generateWeightPath = () => {
    if (chartData.length === 0) return '';
    
    const chartWidth = screenWidth - 80;
    const chartHeight = 150;
    const padding = 10;
    
    // Find min and max for scaling
    const weights = chartData.map(w => w.weight);
    const maxWeight = Math.max(...weights) + 1;
    const minWeight = Math.min(...weights) - 1;
    const range = maxWeight - minWeight || 1;
    
    // Generate points
    const points = chartData.map((record, index) => {
      const x = padding + (index / Math.max(chartData.length - 1, 1)) * (chartWidth - 2 * padding);
      const y = padding + (1 - (record.weight - minWeight) / range) * (chartHeight - 2 * padding);
      return { x, y, weight: record.weight };
    });
    
    // Create path
    if (points.length === 1) {
      return `M ${points[0].x} ${points[0].y}`;
    }
    
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x} ${points[i].y}`;
    }
    
    return path;
  };
  
  // Handle number pad input
  const handleNumberPress = (num: string) => {
    if (num === '←') {
      setInputWeight(inputWeight.slice(0, -1));
    } else if (num === '.' && !inputWeight.includes('.')) {
      setInputWeight(inputWeight + num);
    } else if (num !== '.') {
      if (inputWeight.length < 5) {
        setInputWeight(inputWeight + num);
      }
    }
  };
  
  // Save weight
  const handleSaveWeight = async () => {
    const weight = parseFloat(inputWeight);
    if (weight > 44 && weight < 660) {
      await addWeightRecord(weight, selectedDate);
      setShowWeightModal(false);
      setInputWeight('');
    } else {
      Alert.alert('Invalid Weight', 'Please enter a weight between 44 and 660 lbs');
    }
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
        <Typography variant="h3">Weight Management</Typography>
        <View style={styles.addButton} />
      </View>

      <ScrollView style={styles.content}>
        {/* Weight Chart */}
        <Card style={{ marginBottom: theme.spacing.md }}>
          <Typography variant="h3" style={{ marginBottom: theme.spacing.md }}>Weight Progress</Typography>
          {chartData.length > 0 ? (
            <View style={styles.chart}>
              <Svg width={screenWidth - 80} height={150}>
                {/* Grid lines */}
                <Line x1="10" y1="140" x2={screenWidth - 90} y2="140" stroke={theme.colors.border} strokeWidth="1" />
                <Line x1="10" y1="75" x2={screenWidth - 90} y2="75" stroke={theme.colors.border} strokeWidth="1" strokeDasharray="5,5" />
                <Line x1="10" y1="10" x2={screenWidth - 90} y2="10" stroke={theme.colors.border} strokeWidth="1" />
                
                {/* Weight line */}
                <Path
                  d={generateWeightPath()}
                  stroke={theme.colors.primary}
                  strokeWidth="2"
                  fill="none"
                />
                
                {/* Data points */}
                {chartData.map((record, index) => {
                  const weights = chartData.map(w => w.weight);
                  const maxWeight = Math.max(...weights) + 1;
                  const minWeight = Math.min(...weights) - 1;
                  const range = maxWeight - minWeight || 1;
                  const x = 10 + (index / Math.max(chartData.length - 1, 1)) * (screenWidth - 100);
                  const y = 10 + (1 - (record.weight - minWeight) / range) * 130;
                  
                  return (
                    <Circle
                      key={index}
                      cx={x}
                      cy={y}
                      r="4"
                      fill={theme.colors.primary}
                    />
                  );
                })}
              </Svg>
              
              {/* Weight labels */}
              <View style={styles.chartLabels}>
                <Typography variant="caption" color="secondary">
                  {chartData[0]?.weight.toFixed(1)} lbs
                </Typography>
                <Typography variant="caption" color="secondary">
                  {chartData[chartData.length - 1]?.weight.toFixed(1)} lbs
                </Typography>
              </View>
            </View>
          ) : (
            <View style={styles.chartPlaceholder}>
              <TrendingDown size={48} color={theme.colors.border} />
              <Typography variant="body" color="tertiary" style={{ marginTop: theme.spacing.sm + 4 }}>
                Start logging your weight to see progress
              </Typography>
            </View>
          )}
        </Card>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <Card variant="elevated" style={{ flex: 1, alignItems: 'center' }}>
            <Calendar size={20} color={theme.colors.primary} />
            <Typography variant="h2" style={{ marginTop: theme.spacing.sm }}>{journeyDays}</Typography>
            <Typography variant="caption" color="secondary" style={{ marginTop: 4 }}>Days</Typography>
          </Card>
          <Card variant="elevated" style={{ flex: 1, alignItems: 'center' }}>
            <Target size={20} color={theme.colors.success} />
            <Typography variant="h2" style={{ marginTop: theme.spacing.sm }}>{weightLost}</Typography>
            <Typography variant="caption" color="secondary" style={{ marginTop: 4 }}>lbs Lost</Typography>
          </Card>
          <Card variant="elevated" style={{ flex: 1, alignItems: 'center' }}>
            <Activity size={20} color={theme.colors.warning} />
            <Typography variant="h2" style={{ marginTop: theme.spacing.sm }}>{progress}%</Typography>
            <Typography variant="caption" color="secondary" style={{ marginTop: 4 }}>Progress</Typography>
          </Card>
        </View>

        {/* Goal Weight Card */}
        <TouchableOpacity
          onPress={() => router.push('/(stack)/weight-settings')}
          activeOpacity={0.8}
        >
          <Card style={{ marginBottom: theme.spacing.md2 }}>
          {user?.goalWeight && user.goalWeight > 0 ? (
            <>
              <View style={styles.goalCardHeader}>
                <Typography variant="h3">🎯 Goal Weight</Typography>
                <Typography variant="h2" style={{ color: theme.colors.primary }}>{user.goalWeight} lbs</Typography>
              </View>
              <View style={styles.goalCardBody}>
                <Typography variant="caption" color="secondary" style={{ marginBottom: 4 }}>Remaining</Typography>
                <Typography variant="h3" style={{ color: theme.colors.warning }}>
                  {weightRecords.length > 0 && weightRecords[0].weight > user.goalWeight 
                    ? (weightRecords[0].weight - user.goalWeight).toFixed(1) 
                    : '0'} lbs to go
                </Typography>
              </View>
            </>
          ) : (
            <View style={styles.goalCardEmpty}>
              <Typography variant="h1" style={{ marginRight: theme.spacing.sm + 4 }}>🎯</Typography>
              <View style={styles.goalCardEmptyContent}>
                <Typography variant="h3">Set Your Goal</Typography>
                <Typography variant="body" color="secondary" style={{ marginTop: 2 }}>Define your target weight</Typography>
              </View>
              <Typography variant="h3" color="secondary">→</Typography>
            </View>
          )}
          </Card>
        </TouchableOpacity>

        {/* Action Buttons */}
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onPress={() => {
            setSelectedDate(new Date());
            setInputWeight('');
            setModalView('weight');
            setShowWeightModal(true);
          }}
          style={{ marginBottom: theme.spacing.sm + 4 }}
        >
          📝 Log Weight
        </Button>
        
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          onPress={() => router.push('/(stack)/weight-logs')}
          style={{ marginBottom: theme.spacing.sm + 4 }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%' }}>
            <Typography variant="body" weight="medium">📋 All Weight Logs</Typography>
            <Typography variant="h3" color="secondary">→</Typography>
          </View>
        </Button>
        
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          onPress={() => router.push('/(stack)/weight-settings')}
          style={{ marginBottom: theme.spacing.sm + 4 }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%' }}>
            <Typography variant="body" weight="medium">⚙️ Weight Settings</Typography>
            <Typography variant="h3" color="secondary">→</Typography>
          </View>
        </Button>
      </ScrollView>

      {/* Weight Input Modal */}
      <Modal
        visible={showWeightModal}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowWeightModal(false);
          setModalView('weight');
          setSelectedDate(new Date());
          setInputWeight('');
        }}
      >
        <Pressable 
          style={styles.modalOverlay}
          onPress={() => {
            setShowWeightModal(false);
            setModalView('weight');
            setSelectedDate(new Date());
            setInputWeight('');
          }}
        >
          {modalView === 'weight' ? (
            /* Weight Input View */
            <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <Typography variant="h2">Log Weight</Typography>
                <TouchableOpacity onPress={() => {
                  setShowWeightModal(false);
                  setModalView('weight');
                  setSelectedDate(new Date());
                  setInputWeight('');
                }}>
                  <X size={24} color={theme.colors.text} />
                </TouchableOpacity>
              </View>
              
              {/* Weight Display */}
              <View style={styles.weightDisplay}>
                <Typography variant="h1" style={{ color: theme.colors.primary, fontSize: 48 }}>
                  {inputWeight || '0'}
                </Typography>
                <Typography variant="h2" color="secondary" style={{ marginLeft: theme.spacing.sm }}>lbs</Typography>
              </View>
              
              {/* Date Display */}
              <TouchableOpacity 
                style={styles.dateDisplay}
                onPress={() => {
                  setTempDate(selectedDate);
                  setModalView('date');
                }}
                activeOpacity={0.7}
              >
                <View style={styles.dateButton}>
                  <Typography variant="body" weight="medium" style={{ color: theme.colors.primary }}>
                    {format(selectedDate, 'EEEE, MMM d')}
                  </Typography>
                  <Typography variant="caption" style={{ color: `${theme.colors.primary}99`, marginTop: 2 }}>Tap to change date</Typography>
                </View>
              </TouchableOpacity>
              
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
                        <Typography variant="h2" style={{ fontWeight: '500' }}>{num}</Typography>
                      </TouchableOpacity>
                    ))}
                  </View>
                ))}
              </View>
              
              {/* Save Button */}
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onPress={handleSaveWeight}
                disabled={!inputWeight}
              >
                Save
              </Button>
            </Pressable>
          ) : (
            /* Date Picker View */
            <View style={styles.modalContent}>
              <View style={styles.datePickerHeader}>
                <TouchableOpacity onPress={() => {
                  setSelectedDate(tempDate); // Restore original date
                  setModalView('weight');
                }}>
                  <Typography variant="body" style={{ color: '#007AFF' }}>Cancel</Typography>
                </TouchableOpacity>
                
                <Typography variant="h3" weight="semibold">Select Date</Typography>
                
                <TouchableOpacity onPress={() => {
                  setModalView('weight');
                  // Date is already saved in selectedDate state
                }}>
                  <Typography variant="body" weight="semibold" style={{ color: '#007AFF' }}>Done</Typography>
                </TouchableOpacity>
              </View>
              
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display="spinner"
                maximumDate={new Date()}
                onChange={(event, date) => {
                  if (date) {
                    setSelectedDate(date);
                  }
                }}
                style={{ height: 220, backgroundColor: 'white' }}
                textColor="#000000"
              />
              
              <View style={{ height: 40 }} />
            </View>
          )}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm + 4,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backButton: {
    padding: theme.spacing.sm,
  },
  addButton: {
    padding: theme.spacing.sm,
  },
  content: {
    flex: 1,
    padding: theme.spacing.md,
  },
  chart: {
    height: 150,
  },
  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.sm,
  },
  chartPlaceholder: {
    height: 150,
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm + 4,
    marginBottom: theme.spacing.md2,
  },
  
  // Goal Card Styles
  goalCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm + 4,
  },
  goalCardBody: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm + 4,
  },
  goalCardEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  goalCardEmptyContent: {
    flex: 1,
  },
  
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: theme.borderRadius.lg + 8,
    borderTopRightRadius: theme.borderRadius.lg + 8,
    padding: theme.spacing.md2,
    paddingBottom: theme.spacing.xl2,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md2,
  },
  weightDisplay: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'baseline',
    marginBottom: theme.spacing.xs + 2,
  },
  dateDisplay: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg + 2,
  },
  dateButton: {
    alignItems: 'center',
    backgroundColor: `${theme.colors.primary}0A`,
    borderRadius: theme.borderRadius.md + 2,
    borderWidth: 1,
    borderColor: `${theme.colors.primary}20`,
    paddingVertical: theme.spacing.xs + 2,
    paddingHorizontal: theme.spacing.md2,
  },
  numberPad: {
    marginBottom: theme.spacing.md2,
  },
  numberRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: theme.spacing.xs + 2,
  },
  numberButton: {
    width: 80,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    marginHorizontal: 5,
  },
  
  // Date Picker View Styles
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md2,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
});