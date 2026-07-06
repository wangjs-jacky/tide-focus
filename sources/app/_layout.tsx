import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AudioEngineProvider } from '@/audio/AudioEngine';
import { DebugFloatingEntry } from '@/components/DebugFloatingEntry';
import { OnboardingGate } from '@/components/OnboardingGate';
import { experienceColors } from '@/components/experience';
import { TideProvider } from '@/state/AppState';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(experienceColors.pageDark).catch(() => undefined);
    SplashScreen.hideAsync().catch(() => undefined);
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <TideProvider>
          <AudioEngineProvider>
            <OnboardingGate>
              <StatusBar style="light" />
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" />
              </Stack>
              <DebugFloatingEntry />
            </OnboardingGate>
          </AudioEngineProvider>
        </TideProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
