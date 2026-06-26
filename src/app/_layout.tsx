import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AppProvider } from '../context/AppContext';
import { ActivityIndicator, View, Text } from 'react-native';
import { useAppContext } from '../hooks/use-app-context';

function RootLayoutNav() {
  const { user, isAuthLoading } = useAppContext();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Tunggu sampai data selesai dimuat dari storage
    if (isAuthLoading) return;

    const inAuthGroup = segments[0] === '(tabs)';

    if (!user) {
      // Belum login → arahkan ke halaman login
      router.replace('/login');
    } else if (user && !inAuthGroup) {
      // Sudah login tapi berada di luar tab → masuk ke dashboard
      router.replace('/(tabs)');
    }
  }, [user, isAuthLoading, segments]);

  // Loading screen saat app pertama kali membaca storage
  if (isAuthLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAFBFC' }}>
        <ActivityIndicator size="large" color="#0052FF" />
        <Text style={{ marginTop: 12, color: '#7A869A', fontWeight: '600' }}>Memeriksa Profil...</Text>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <RootLayoutNav />
    </AppProvider>
  );
}