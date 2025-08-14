import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { ConcentrationChart } from '../../components/ConcentrationChart';
import { GlobalDateHeader } from '../../components/DatePicker';
import { InjectionModal } from '../../components/InjectionModal';
import { useStore, Injection } from '../../stores/useStore';
import { theme } from '../../constants/theme';
import { format, formatDistanceToNow } from 'date-fns';
import { Plus, Calendar, MapPin, Droplet, Clock, Target, Trash2, Edit2 } from 'lucide-react-native';
import { Button, Card, Typography } from '../../components/ui';

export default function InjectionScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [chartDays, setChartDays] = useState(7);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingInjection, setEditingInjection] = useState<Injection | null>(null);
  
  const {
    injections,
    selectedDate,
    setSelectedDate,
    getNextInjectionDate,
    getNextInjectionSite,
    getConcentrationForDate,
    deleteInjection,
  } = useStore();

  const nextInjectionDate = getNextInjectionDate();
  const nextSite = getNextInjectionSite();
  const concentration = getConcentrationForDate(selectedDate);

  const formatSiteName = (site: string) => {
    return site
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

  const getSiteColor = (site: string) => {
    const siteColors: { [key: string]: string } = {
      'leftThigh': theme.colors.info,
      'rightThigh': theme.colors.info,
      'leftAbdomen': theme.colors.success,
      'rightAbdomen': theme.colors.success,
      'leftArm': theme.colors.warning,
      'rightArm': theme.colors.warning,
    };
    return siteColors[site] || theme.colors.textSecondary;
  };

  const getSiteEmoji = (site: string) => {
    if (site.includes('Thigh')) return '🦾';
    if (site.includes('Abdomen')) return '👕';
    if (site.includes('Arm')) return '💪';
    return '🎯';
  };

  const handleDeleteInjection = (id: string, date: Date) => {
    Alert.alert(
      'Delete Injection',
      `Are you sure you want to delete this injection from ${format(date, 'MMM d, yyyy')}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteInjection(id);
          },
        },
      ],
    );
  };

  const handleEditInjection = (injection: Injection) => {
    setEditingInjection(injection);
    setEditModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
      >
        <GlobalDateHeader
          variant="title"
          title="Injection Tracker"
          selectedDate={selectedDate}
          onDateSelect={setSelectedDate}
        />
        
        <View style={styles.contentContainer}>
        <ConcentrationChart days={chartDays} injections={injections} />
        
        <View style={styles.chartControls}>
          {[7, 14, 30].map((days) => (
            <TouchableOpacity
              key={days}
              style={[
                styles.chartControlButton,
                chartDays === days && styles.chartControlButtonActive,
              ]}
              onPress={() => setChartDays(days)}
            >
              <Typography
                variant="caption"
                weight="semibold"
                style={{ color: chartDays === days ? '#ffffff' : theme.colors.text }}
              >
                {days}D
              </Typography>
            </TouchableOpacity>
          ))}
        </View>

        {nextInjectionDate && (
          <View style={styles.nextInjectionCard}>
            <View style={styles.nextInjectionHeader}>
              <Clock size={24} color={theme.colors.primary} />
              <Typography variant="h3" style={{ marginLeft: theme.spacing.sm }}>Next Injection</Typography>
            </View>
            
            <View style={styles.nextInjectionInfo}>
              <View style={styles.infoRow}>
                <Calendar size={18} color={theme.colors.textSecondary} />
                <View style={styles.infoContent}>
                  <Typography variant="caption" color="secondary" style={{ marginBottom: theme.spacing.xs }}>Date</Typography>
                  <Typography variant="h3">
                    {format(nextInjectionDate, 'EEEE, MMMM d')}
                  </Typography>
                  <Typography variant="caption" color="tertiary" style={{ marginTop: theme.spacing.xs }}>
                    {formatDistanceToNow(nextInjectionDate, { addSuffix: true })}
                  </Typography>
                </View>
              </View>
              
              <View style={styles.infoRow}>
                <MapPin size={18} color={theme.colors.textSecondary} />
                <View style={styles.infoContent}>
                  <Typography variant="caption" color="secondary" style={{ marginBottom: theme.spacing.xs }}>Suggested Site</Typography>
                  <Typography variant="h3">{formatSiteName(nextSite)}</Typography>
                  <Typography variant="caption" color="tertiary" style={{ marginTop: theme.spacing.xs }}>Rotate injection sites</Typography>
                </View>
              </View>
              
              <View style={styles.infoRow}>
                <Droplet size={18} color={theme.colors.textSecondary} />
                <View style={styles.infoContent}>
                  <Typography variant="caption" color="secondary" style={{ marginBottom: theme.spacing.xs }}>Current Level</Typography>
                  <Typography 
                    variant="h3"
                    style={{ color: concentration > 50 ? theme.colors.success : theme.colors.warning }}
                  >
                    {Math.round(concentration)}%
                  </Typography>
                  <Typography variant="caption" color="tertiary" style={{ marginTop: theme.spacing.xs }}>Medication concentration</Typography>
                </View>
              </View>
            </View>
          </View>
        )}

        {injections.length > 0 && (
          <View style={styles.siteHistoryCard}>
            <View style={styles.siteHistoryHeader}>
              <Target size={20} color={theme.colors.primary} />
              <Typography variant="h3" style={{ marginLeft: theme.spacing.sm }}>Recent Injection Sites</Typography>
            </View>
            <Typography variant="caption" color="secondary" style={{ marginBottom: theme.spacing.md, marginLeft: 28 }}>Last 4 injections for rotation tracking</Typography>
            <View style={styles.siteHistoryGrid}>
              {injections.slice(0, 4).map((injection, index) => (
                <View key={injection.id} style={styles.siteHistoryItem}>
                  <View style={[
                    styles.siteHistoryBadge,
                    { backgroundColor: getSiteColor(injection.site) + '33' }
                  ]}>
                    <Typography variant="h2">
                      {getSiteEmoji(injection.site)}
                    </Typography>
                  </View>
                  <Typography variant="caption" weight="semibold">
                    {formatSiteName(injection.site).split(' ')[0]}
                  </Typography>
                  <Typography variant="caption" color="secondary">
                    {formatSiteName(injection.site).split(' ')[1]}
                  </Typography>
                  <Typography variant="caption" color="tertiary" style={{ fontSize: 10, marginTop: theme.spacing.xs }}>
                    {format(injection.date, 'MMM d')}
                  </Typography>
                  {index === 0 && (
                    <View style={styles.siteHistoryRecent}>
                      <Typography variant="caption" style={{ fontSize: 8, color: '#ffffff', fontWeight: '700' }}>LAST</Typography>
                    </View>
                  )}
                </View>
              ))}
            </View>
            {nextSite && (
              <View style={styles.nextSiteRecommendation}>
                <Typography variant="caption" color="secondary">Next recommended: </Typography>
                <Typography variant="caption" weight="semibold" style={{ color: theme.colors.primary }}>
                  {getSiteEmoji(nextSite)} {formatSiteName(nextSite)}
                </Typography>
              </View>
            )}
          </View>
        )}

        <TouchableOpacity
          style={styles.recordButton}
          activeOpacity={0.8}
          onPress={() => setModalVisible(true)}
        >
          <Plus size={24} color="#ffffff" />
          <Typography variant="h3" style={{ color: '#ffffff' }}>Record Injection</Typography>
        </TouchableOpacity>

        <View style={styles.historySection}>
          <Typography variant="h2" weight="bold" style={{ marginBottom: theme.spacing.lg }}>Injection History</Typography>
          {injections.length > 0 ? (
            injections.slice(0, 10).map((injection) => {
              const isFuture = injection.date > new Date();
              return (
                <View key={injection.id} style={[
                  styles.historyItem,
                  isFuture && styles.historyItemFuture
                ]}>
                  <View style={[
                    styles.historyDate,
                    isFuture && styles.historyDateFuture
                  ]}>
                    <Typography 
                      variant="h2" 
                      weight="bold"
                      style={{ color: isFuture ? theme.colors.info : theme.colors.primary }}
                    >
                      {format(injection.date, 'd')}
                    </Typography>
                    <Typography 
                      variant="caption"
                      style={{ color: isFuture ? theme.colors.info + '99' : theme.colors.textSecondary, textTransform: 'uppercase' }}
                    >
                      {format(injection.date, 'MMM')}
                    </Typography>
                    {isFuture && (
                      <Typography 
                        variant="caption" 
                        weight="bold"
                        style={{ 
                          fontSize: 9, 
                          color: theme.colors.info,
                          backgroundColor: theme.colors.info + '33',
                          paddingHorizontal: 4,
                          paddingVertical: 1,
                          borderRadius: 4,
                          marginTop: 2
                        }}
                      >
                        PLANNED
                      </Typography>
                    )}
                  </View>
                  <View style={styles.historyContent}>
                    <Typography 
                      variant="body" 
                      weight="semibold"
                      style={{ opacity: isFuture ? 0.7 : 1 }}
                    >
                      {injection.medication} - {injection.dose}mg
                    </Typography>
                    <Typography 
                      variant="caption" 
                      color="secondary"
                      style={{ marginTop: theme.spacing.xs, opacity: isFuture ? 0.7 : 1 }}
                    >
                      {formatSiteName(injection.site)}
                    </Typography>
                    <Typography 
                      variant="caption" 
                      color="tertiary"
                      style={{ marginTop: theme.spacing.xs, opacity: isFuture ? 0.7 : 1 }}
                    >
                      {format(injection.date, 'h:mm a')} • {formatDistanceToNow(injection.date, { addSuffix: true })}
                    </Typography>
                  </View>
                  <View style={styles.actionButtons}>
                    <TouchableOpacity 
                      style={styles.editButton}
                      onPress={() => handleEditInjection(injection)}
                    >
                      <Edit2 size={18} color={isFuture ? theme.colors.info : theme.colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={styles.deleteButton}
                      onPress={() => handleDeleteInjection(injection.id, injection.date)}
                    >
                      <Trash2 size={18} color={theme.colors.danger} />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Typography variant="body" color="secondary" style={{ marginBottom: theme.spacing.xs }}>No injections recorded yet</Typography>
              <Typography variant="caption" color="tertiary" style={{ textAlign: 'center' }}>
                Tap the button above to record your first injection
              </Typography>
            </View>
          )}
        </View>
        </View>
      </ScrollView>

      <InjectionModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
      
      {editingInjection && (
        <InjectionModal
          visible={editModalVisible}
          onClose={() => {
            setEditModalVisible(false);
            setEditingInjection(null);
          }}
          editMode={true}
          injectionToEdit={editingInjection}
        />
      )}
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
  scrollContent: {
    padding: theme.spacing.md,
  },
  chartControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  chartControlButton: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  chartControlButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  nextInjectionCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    ...theme.shadows.md,
  },
  nextInjectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  nextInjectionInfo: {
    gap: theme.spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  recordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.xl,
    gap: theme.spacing.sm,
    ...theme.shadows.md,
  },
  historySection: {
    marginBottom: theme.spacing.xl,
  },
  historyItem: {
    flexDirection: 'row',
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  historyDate: {
    width: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: theme.colors.borderLight,
    marginRight: theme.spacing.md,
  },
  historyContent: {
    flex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editButton: {
    padding: theme.spacing.sm,
    marginRight: theme.spacing.xs,
    justifyContent: 'center',
  },
  deleteButton: {
    padding: theme.spacing.sm,
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  siteHistoryCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    ...theme.shadows.md,
  },
  siteHistoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  siteHistoryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  siteHistoryItem: {
    alignItems: 'center',
    position: 'relative',
    flex: 1,
  },
  siteHistoryBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.xs,
  },
  siteHistoryRecent: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  nextSiteRecommendation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
  },
  // Styles for future/planned injections
  historyItemFuture: {
    borderWidth: 1,
    borderColor: theme.colors.info + '4D',
    borderStyle: 'dashed' as const,
    backgroundColor: theme.colors.info + '0D',
  },
  historyDateFuture: {
    borderRightColor: theme.colors.info + '4D',
  },
});