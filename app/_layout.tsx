import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { useStore } from '../stores/useStore';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { theme } from '../constants/theme';

function SplashScreen() {
  return (
    <View style={styles.splashContainer}>
      <Text style={styles.appName}>GLP-1 Tracker</Text>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text style={styles.loadingText}>Loading your data...</Text>
    </View>
  );
}

function AppContent() {
  const [isReady, setIsReady] = useState(false);
  const initializeStore = useStore((state) => state.initialize);
  const isLoading = useStore((state) => state.isLoading);

  useEffect(() => {
    const loadApp = async () => {
      try {
        await initializeStore();
      } catch (error) {
        console.error('Failed to initialize app:', error);
      } finally {
        // Give a minimum loading time for smooth transition
        setTimeout(() => {
          setIsReady(true);
        }, 500);
      }
    };

    loadApp();
  }, []);

  if (!isReady || isLoading) {
    return <SplashScreen />;
  }

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="(stack)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        // Log to error tracking service in production
        console.error('App Error:', error, errorInfo);
      }}
    >
      <AppContent />
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    padding: theme.spacing.xl,
  },
  appName: {
    fontSize: theme.fontSize['3xl'],
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
    marginBottom: theme.spacing.xxl,
  },
  loadingText: {
    marginTop: theme.spacing.lg,
    fontSize: theme.fontSize.base,
    color: theme.colors.textSecondary,
  },
});