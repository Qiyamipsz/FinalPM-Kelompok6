import React, { useContext, useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AppProvider, AppContext } from '../context/AppContext';
import { ActivityIndicator, View, Text } from 'react-native';

function RootLayoutNav() {
  const { user, isAuthLoading } = useContext(AppContext) as any;
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Jangan lakukan navigasi apapun selama data login masih dimuat dari HP
    if (isAuthLoading) return;

    // Mengetahui posisi user saat ini ada di folder mana
    const inAuthGroup = segments[0] === '(tabs)';

    // KODE DETEKSI (Cek tab terminal VS Code kamu saat aplikasi jalan!)
    console.log("=== STATUS LIVE SATPAM ROUTE ===");
    console.log("Apakah data selesai dimuat?:", !isAuthLoading);
    console.log("Data Pengguna:", user);
    console.log("Posisi Folder Saat Ini:", segments[0] || "Root (Luar)");
    console.log("Apakah ada di dalam folder (tabs)?:", inAuthGroup);

    // LOGIKA PENGAMAN RUTE
    if (!user) {
      // Jika TIDAK ADA user, paksa harus ke halaman login, tidak boleh di tempat lain
      console.log("👉 Aksi: User kosong! Tendang ke halaman /login");
      router.replace('/login');
    } else if (user && !inAuthGroup) {
      // Jika ADA user tapi tersesat di luar folder (tabs), masukkan ke dashboard utama
      console.log("👉 Aksi: User ada! Masukkan ke halaman utama /(tabs)");
      router.replace('/(tabs)');
    }
  }, [user, isAuthLoading, segments]);

  // Tampilan loading screen saat aplikasi pertama kali membaca memori HP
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