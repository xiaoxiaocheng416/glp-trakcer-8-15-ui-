import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addDays, differenceInDays, differenceInHours } from 'date-fns';
// @ts-ignore - JavaScript module
import { 
  calculateConcentration,
  calculateRemainingMg,
  getPhase,
  getPhaseColor,
  getDescription,
  timeUntilNextInjection 
} from '../utils/concentration-algorithm';

export interface Injection {
  id: string;
  date: Date;
  medication: 'Ozempic' | 'Mounjaro';
  dose: number;
  site: 'leftThigh' | 'rightThigh' | 'leftAbdomen' | 'rightAbdomen' | 'leftArm' | 'rightArm';
}

export interface WeightRecord {
  id: string;
  date: Date;
  weight: number;
}

export interface MoodRecord {
  id: string;
  date: Date;
  mood: 'great' | 'good' | 'okay' | 'tired' | 'bad';
}

export interface SideEffect {
  id: string;
  date: Date;
  symptoms: Array<'nausea' | 'fatigue' | 'constipation' | 'headache' | 'none'>;
  severity: 'mild' | 'moderate' | 'severe';
  notes?: string;
}

export interface Photo {
  id: string;
  date: Date;
  uri: string;
  weight?: number;
  thumbnail?: string;
}

interface User {
  name: string;
  startDate: Date;
  startWeight: number;
  currentWeight: number;
  goalWeight?: number;
  medication: 'Ozempic' | 'Mounjaro';
  currentDose: number;
  injectionInterval: number;
}

interface AppState {
  user: User | null;
  injections: Injection[];
  weightRecords: WeightRecord[];
  moodRecords: MoodRecord[];
  sideEffects: SideEffect[];
  photos: Photo[];
  selectedDate: Date;
  isLoading: boolean;
  
  initialize: () => Promise<void>;
  saveToStorage: () => Promise<void>;
  updateUser: (user: Partial<User>) => Promise<void>;
  addInjection: (injection: Omit<Injection, 'id'>) => Promise<void>;
  updateInjection: (id: string, updates: Partial<Omit<Injection, 'id'>>) => Promise<void>;
  deleteInjection: (id: string) => Promise<void>;
  addWeightRecord: (weight: number, date?: Date) => Promise<void>;
  updateWeightRecord: (id: string, weight: number, date: Date) => Promise<void>;
  deleteWeightRecord: (id: string) => Promise<void>;
  deleteMultipleWeightRecords: (ids: string[]) => Promise<void>;
  addMoodRecord: (mood: MoodRecord['mood'], date?: Date) => Promise<void>;
  addSideEffect: (symptoms: SideEffect['symptoms'], severity: SideEffect['severity'], notes?: string, date?: Date) => Promise<void>;
  // TODO: These photo methods are not used - my-journey uses separate storage
  // Keeping for potential future migration
  // addPhoto: (uri: string, weight?: number, thumbnail?: string) => Promise<void>;
  // deletePhoto: (id: string) => Promise<void>;
  // getPhotoByDate: (date: Date) => Photo | null;
  getSideEffectForDate: (date: Date) => SideEffect | null;
  getMoodForDate: (date: Date) => MoodRecord | null;
  getWeightForDate: (date: Date) => WeightRecord | null;
  getConcentrationForDate: (date: Date) => number;
  getRemainingMgForDate: (date: Date) => number;
  getTotalInjectedMg: (upToDate?: Date) => number;
  getCurrentMgAndPercentage: () => { remainingMg: number; percentage: number };
  getLatestPhoto: (upToDate?: Date) => Photo | null;
  setSelectedDate: (date: Date) => void;
  getLastInjection: () => Injection | null;
  getNextInjectionDate: () => Date | null;
  getNextInjectionSite: () => Injection['site'];
  getCurrentConcentration: () => number;
  getConcentrationPhase: () => string;
  getConcentrationColor: () => string;
  getJourneyDays: (upToDate?: Date) => number;
  getTotalWeightLost: (upToDate?: Date) => number;
  getStartWeight: () => number | null;
  exportBackup: () => Promise<string>;
  importBackup: (data: string) => Promise<void>;
}

const STORAGE_KEY = 'glp1-tracker-data';

export const useStore = create<AppState>((set, get) => ({
  user: null,
  injections: [],
  weightRecords: [],
  moodRecords: [],
  sideEffects: [],
  photos: [],
  selectedDate: new Date(),
  isLoading: true,

  initialize: async () => {
    try {
      // Start loading immediately
      set({ isLoading: true });
      
      // Use requestAnimationFrame to avoid blocking the main thread
      await new Promise(resolve => requestAnimationFrame(resolve));
      
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      
      if (data) {
        // Parse data in chunks to avoid blocking
        await new Promise(resolve => requestAnimationFrame(resolve));
        const parsed = JSON.parse(data);
        
        // Process user data first (most critical)
        if (parsed.user) {
          const weightRecords = (parsed.weightRecords || []).map((rec: any) => ({
            ...rec,
            date: new Date(rec.date),
          }));
          
          // Sort weight records by date (oldest first)
          const sortedRecords = [...weightRecords].sort((a, b) => 
            new Date(a.date).getTime() - new Date(b.date).getTime()
          );
          
          // Clean up startWeight if it's 200 and we have actual records
          if (parsed.user.startWeight === 200 && sortedRecords.length > 0) {
            parsed.user.startWeight = sortedRecords[0].weight;
          }
          
          // Clean up currentWeight if it's 200 and we have actual records
          if (parsed.user.currentWeight === 200 && sortedRecords.length > 0) {
            // Use the most recent weight
            parsed.user.currentWeight = sortedRecords[sortedRecords.length - 1].weight;
          }
          
          // Set user data immediately for faster initial render
          set({
            user: {
              ...parsed.user,
              startDate: new Date(parsed.user.startDate),
            },
          });
        }
        
        // Load recent data first (last 7 days)
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        
        // Process recent injections
        const injections = (parsed.injections || []).map((inj: any) => ({
          ...inj,
          date: new Date(inj.date),
        }));
        const recentInjections = injections.filter((inj: Injection) => 
          inj.date > sevenDaysAgo
        );
        
        // Process recent weight records
        const weightRecords = (parsed.weightRecords || []).map((rec: any) => ({
          ...rec,
          date: new Date(rec.date),
        }));
        const recentWeights = weightRecords.filter((rec: WeightRecord) => 
          rec.date > sevenDaysAgo
        );
        
        // Set recent data for immediate use
        set({
          injections: recentInjections,
          weightRecords: recentWeights,
          isLoading: false,
        });
        
        // Load remaining data in background
        requestAnimationFrame(() => {
          set({
            injections: injections,
            weightRecords: weightRecords,
            moodRecords: (parsed.moodRecords || []).map((rec: any) => ({
              ...rec,
              date: new Date(rec.date),
            })),
            sideEffects: (parsed.sideEffects || []).map((rec: any) => ({
              ...rec,
              date: new Date(rec.date),
            })),
            photos: (parsed.photos || []).map((photo: any) => ({
              ...photo,
              date: new Date(photo.date),
            })),
          });
        });
      } else {
        // No existing data, create default user
        const defaultUser: User = {
          name: 'User',
          startDate: new Date(),
          startWeight: 0,
          currentWeight: 0,
          medication: 'Ozempic',
          currentDose: 0.25,
          injectionInterval: 7,
        };
        set({ user: defaultUser, isLoading: false });
        
        // Save default data in background
        requestAnimationFrame(async () => {
          await get().saveToStorage();
        });
      }
    } catch (error) {
      console.error('Failed to initialize store:', error);
      // Ensure we always set isLoading to false on error
      set({ 
        isLoading: false,
        user: {
          name: 'User',
          startDate: new Date(),
          startWeight: 0,
          currentWeight: 0,
          medication: 'Ozempic',
          currentDose: 0.25,
          injectionInterval: 7,
        }
      });
    }
  },

  saveToStorage: async () => {
    const state = get();
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          user: state.user,
          injections: state.injections,
          weightRecords: state.weightRecords,
          moodRecords: state.moodRecords,
          sideEffects: state.sideEffects,
          photos: state.photos,
        })
      );
    } catch (error) {
      console.error('Failed to save to storage:', error);
    }
  },

  updateUser: async (updates) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    }));
    await get().saveToStorage();
  },

  addInjection: async (injection) => {
    const newInjection: Injection = {
      ...injection,
      id: Date.now().toString(),
    };
    set((state) => ({
      injections: [...state.injections, newInjection].sort(
        (a, b) => b.date.getTime() - a.date.getTime()
      ),
    }));
    await get().saveToStorage();
  },

  updateInjection: async (id, updates) => {
    set((state) => {
      const updatedInjections = state.injections.map(injection =>
        injection.id === id 
          ? { ...injection, ...updates }
          : injection
      );
      
      // Re-sort by date (newest first) since date might have changed
      updatedInjections.sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      
      return { injections: updatedInjections };
    });
    await get().saveToStorage();
  },

  deleteInjection: async (id) => {
    set((state) => ({
      injections: state.injections.filter((inj) => inj.id !== id),
    }));
    await get().saveToStorage();
  },

  addWeightRecord: async (weight, date) => {
    const newRecord: WeightRecord = {
      id: Date.now().toString(),
      date: date || new Date(),
      weight,
    };
    set((state) => {
      // Check if this is the first record and if startWeight needs to be set
      const isFirstRecord = state.weightRecords.length === 0;
      const needsStartWeight = !state.user?.startWeight || 
                              state.user.startWeight === 0 || 
                              state.user.startWeight === 200; // Also check for 200
      
      return {
        weightRecords: [...state.weightRecords, newRecord].sort(
          (a, b) => b.date.getTime() - a.date.getTime()
        ),
        user: state.user ? {
          ...state.user,
          currentWeight: weight,
          // If first record and no valid startWeight, set it automatically
          ...(isFirstRecord && needsStartWeight ? { startWeight: weight } : {})
        } : null,
      };
    });
    await get().saveToStorage();
  },

  deleteWeightRecord: async (id) => {
    set((state) => {
      const updatedRecords = state.weightRecords.filter(r => r.id !== id);
      
      // If no records left, reset everything to 0
      if (updatedRecords.length === 0) {
        return {
          weightRecords: [],
          user: state.user ? {
            ...state.user,
            startWeight: 0,    // Reset to 0
            currentWeight: 0   // Reset to 0
          } : null
        };
      }
      
      // Otherwise, update to actual values from remaining records
      const sortedByDate = [...updatedRecords].sort((a, b) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );
      
      return {
        weightRecords: updatedRecords,
        user: state.user ? {
          ...state.user,
          startWeight: sortedByDate[0].weight,     // Earliest record
          currentWeight: updatedRecords[0].weight  // Most recent record (already sorted desc)
        } : null
      };
    });
    await get().saveToStorage();
  },

  deleteMultipleWeightRecords: async (ids) => {
    set((state) => {
      const updatedRecords = state.weightRecords.filter(r => !ids.includes(r.id));
      
      // If no records left, reset everything to 0
      if (updatedRecords.length === 0) {
        return {
          weightRecords: [],
          user: state.user ? {
            ...state.user,
            startWeight: 0,    // Reset to 0
            currentWeight: 0   // Reset to 0
          } : null
        };
      }
      
      // Otherwise, update to actual values from remaining records
      const sortedByDate = [...updatedRecords].sort((a, b) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );
      
      return {
        weightRecords: updatedRecords,
        user: state.user ? {
          ...state.user,
          startWeight: sortedByDate[0].weight,     // Earliest record
          currentWeight: updatedRecords[0].weight  // Most recent record (already sorted desc)
        } : null
      };
    });
    await get().saveToStorage();
  },

  updateWeightRecord: async (id, weight, date) => {
    set((state) => {
      const updatedRecords = state.weightRecords.map(record => 
        record.id === id 
          ? { ...record, weight, date }
          : record
      );
      
      // Sort by date (newest first for currentWeight)
      updatedRecords.sort((a, b) => b.date.getTime() - a.date.getTime());
      
      // Also get the earliest record for startWeight
      const sortedByDateAsc = [...updatedRecords].sort((a, b) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );
      
      return {
        weightRecords: updatedRecords,
        user: state.user ? {
          ...state.user,
          startWeight: sortedByDateAsc[0].weight,   // Earliest record
          currentWeight: updatedRecords[0].weight   // Most recent record
        } : null
      };
    });
    await get().saveToStorage();
  },

  addMoodRecord: async (mood, date) => {
    const recordDate = date || get().selectedDate;
    const newRecord: MoodRecord = {
      id: Date.now().toString(),
      date: recordDate,
      mood,
    };
    set((state) => ({
      moodRecords: [...state.moodRecords, newRecord].sort(
        (a, b) => b.date.getTime() - a.date.getTime()
      ),
    }));
    await get().saveToStorage();
  },

  // TODO: These photo methods are not used - my-journey uses separate storage
  // Keeping implementation for potential future migration
  /*
  addPhoto: async (uri, weight, thumbnail) => {
    const newPhoto: Photo = {
      id: Date.now().toString(),
      date: new Date(),
      uri,
      weight,
      thumbnail,
    };
    set((state) => ({
      photos: [...state.photos, newPhoto].sort(
        (a, b) => a.date.getTime() - b.date.getTime()  // Sort ascending for timeline
      ),
    }));
    await get().saveToStorage();
  },

  deletePhoto: async (id) => {
    set((state) => ({
      photos: state.photos.filter(photo => photo.id !== id),
    }));
    await get().saveToStorage();
  },

  getPhotoByDate: (date) => {
    const { photos } = get();
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    
    return photos.find(photo => {
      const photoDate = new Date(photo.date);
      photoDate.setHours(0, 0, 0, 0);
      return photoDate.getTime() === targetDate.getTime();
    }) || null;
  },
  */

  addSideEffect: async (symptoms, severity, notes, date) => {
    const recordDate = date || get().selectedDate;
    const normalizedDate = new Date(recordDate);
    normalizedDate.setHours(0, 0, 0, 0);
    
    const existing = get().getSideEffectForDate(normalizedDate);
    if (existing) {
      set((state) => ({
        sideEffects: state.sideEffects.map(se => 
          se.id === existing.id 
            ? { ...se, symptoms, severity, notes }
            : se
        ),
      }));
    } else {
      const newRecord: SideEffect = {
        id: Date.now().toString(),
        date: normalizedDate,
        symptoms,
        severity,
        notes,
      };
      set((state) => ({
        sideEffects: [...state.sideEffects, newRecord].sort(
          (a, b) => b.date.getTime() - a.date.getTime()
        ),
      }));
    }
    await get().saveToStorage();
  },

  getSideEffectForDate: (date) => {
    const { sideEffects } = get();
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    
    return sideEffects.find(se => {
      const seDate = new Date(se.date);
      seDate.setHours(0, 0, 0, 0);
      return seDate.getTime() === targetDate.getTime();
    }) || null;
  },

  getLastInjection: () => {
    const { injections } = get();
    return injections.length > 0 ? injections[0] : null;
  },

  getNextInjectionDate: () => {
    const { user } = get();
    const lastInjection = get().getLastInjection();
    if (!lastInjection || !user) return null;
    return addDays(lastInjection.date, user.injectionInterval);
  },

  getNextInjectionSite: () => {
    const { injections } = get();
    const sites: Injection['site'][] = ['leftThigh', 'rightThigh', 'leftAbdomen', 'rightAbdomen', 'leftArm', 'rightArm'];
    
    if (injections.length === 0) return 'leftThigh';
    
    // Get last 3 injection sites to avoid repetition
    const recentSites = injections.slice(0, 3).map(i => i.site);
    
    // Find a site that hasn't been used in the last 3 injections
    const availableSites = sites.filter(s => !recentSites.includes(s));
    
    if (availableSites.length > 0) {
      return availableSites[0];
    }
    
    // If all sites have been used recently, use the least recent
    const lastInjection = injections[0];
    const currentIndex = sites.indexOf(lastInjection.site);
    return sites[(currentIndex + 1) % sites.length];
  },

  getCurrentConcentration: () => {
    const { injections } = get();
    return calculateConcentration(injections, new Date());
  },

  getConcentrationPhase: () => {
    const concentration = get().getCurrentConcentration();
    return getPhase(concentration);
  },

  getConcentrationColor: () => {
    const phase = get().getConcentrationPhase();
    return getPhaseColor(phase);
  },

  getJourneyDays: (upToDate?: Date) => {
    const { user } = get();
    if (!user) return 0;
    const targetDate = upToDate || new Date();
    // Calculate days from start to the specified date
    const days = differenceInDays(targetDate, user.startDate);
    // Don't show negative days for dates before start
    return Math.max(0, days);
  },

  getTotalWeightLost: (upToDate?: Date) => {
    const { weightRecords } = get();
    
    // If no weight records exist, don't calculate
    if (weightRecords.length === 0) return 0;
    
    const targetDate = upToDate || new Date();
    
    // Filter records up to the specified date
    const recordsUpToDate = weightRecords.filter(record => 
      new Date(record.date) <= targetDate
    );
    
    if (recordsUpToDate.length === 0) return 0;
    
    // Use the unified getStartWeight function
    const startWeight = get().getStartWeight();
    if (!startWeight) return 0;
    
    // Get weight from the most recent record up to the date
    const currentWeight = recordsUpToDate[0].weight;  // Already sorted desc
    
    return Math.max(0, startWeight - currentWeight);
  },

  getStartWeight: () => {
    const state = get();
    
    // Only use actual weight records, never trust user.startWeight
    if (state.weightRecords.length > 0) {
      const sorted = [...state.weightRecords].sort((a, b) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );
      return sorted[0].weight;
    }
    
    // No records = no starting weight
    return null;
  },

  setSelectedDate: (date: Date) => {
    set({ selectedDate: date });
  },

  getMoodForDate: (date: Date) => {
    const { moodRecords } = get();
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    
    return moodRecords.find(record => {
      const recordDate = new Date(record.date);
      recordDate.setHours(0, 0, 0, 0);
      return recordDate.getTime() === targetDate.getTime();
    }) || null;
  },

  getWeightForDate: (date: Date) => {
    const { weightRecords } = get();
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    
    return weightRecords.find(record => {
      const recordDate = new Date(record.date);
      recordDate.setHours(0, 0, 0, 0);
      return recordDate.getTime() === targetDate.getTime();
    }) || null;
  },

  getConcentrationForDate: (date: Date) => {
    const { injections } = get();
    return calculateConcentration(injections, date);
  },
  getRemainingMgForDate: (date: Date) => {
    const { injections } = get();
    return calculateRemainingMg(injections, date);
  },
  getTotalInjectedMg: (upToDate?: Date) => {
    const { injections } = get();
    const targetDate = upToDate || new Date();
    
    return injections
      .filter(injection => {
        const injDate = injection.date instanceof Date ? injection.date : new Date(injection.date);
        return injDate <= targetDate;
      })
      .reduce((sum, injection) => sum + parseFloat(injection.dose.toString()), 0);
  },
  getCurrentMgAndPercentage: () => {
    const now = new Date();
    const remainingMg = get().getRemainingMgForDate(now);
    const totalMg = get().getTotalInjectedMg(now);
    const percentage = totalMg > 0 ? (remainingMg / totalMg) * 100 : 0;
    
    return {
      remainingMg: parseFloat(remainingMg.toFixed(2)),
      percentage: Math.round(percentage)
    };
  },

  getLatestPhoto: (upToDate?: Date) => {
    const { photos } = get();
    if (photos.length === 0) return null;
    
    const targetDate = upToDate || new Date();
    
    // Filter photos up to the specified date
    const photosUpToDate = photos.filter(photo => 
      photo.date <= targetDate
    );
    
    if (photosUpToDate.length === 0) return null;
    
    // Return the most recent photo up to the date
    return photosUpToDate.sort((a, b) => b.date.getTime() - a.date.getTime())[0];
  },
  
  exportBackup: async () => {
    const state = get();
    try {
      // Get journey photos from separate storage
      const journeyPhotos = await AsyncStorage.getItem('journey_photos');
      
      const backup = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        storeData: {
          user: state.user,
          injections: state.injections,
          weightRecords: state.weightRecords,
          moodRecords: state.moodRecords,
          sideEffects: state.sideEffects,
          photos: state.photos,
        },
        journeyPhotos: journeyPhotos ? JSON.parse(journeyPhotos) : [],
      };
      
      return JSON.stringify(backup);
    } catch (error) {
      console.error('Failed to export backup:', error);
      throw error;
    }
  },
  
  importBackup: async (data: string) => {
    try {
      const backup = JSON.parse(data);
      
      // Restore main store data
      if (backup.storeData) {
        const { user, injections, weightRecords, moodRecords, sideEffects, photos } = backup.storeData;
        
        set({
          user: user ? {
            ...user,
            startDate: new Date(user.startDate),
          } : null,
          injections: (injections || []).map((inj: any) => ({
            ...inj,
            date: new Date(inj.date),
          })),
          weightRecords: (weightRecords || []).map((rec: any) => ({
            ...rec,
            date: new Date(rec.date),
          })),
          moodRecords: (moodRecords || []).map((rec: any) => ({
            ...rec,
            date: new Date(rec.date),
          })),
          sideEffects: (sideEffects || []).map((rec: any) => ({
            ...rec,
            date: new Date(rec.date),
          })),
          photos: (photos || []).map((photo: any) => ({
            ...photo,
            date: new Date(photo.date),
          })),
        });
        
        await get().saveToStorage();
      }
      
      // Restore journey photos to separate storage
      if (backup.journeyPhotos) {
        await AsyncStorage.setItem('journey_photos', JSON.stringify(backup.journeyPhotos));
      }
    } catch (error) {
      console.error('Failed to import backup:', error);
      throw error;
    }
  },
}));