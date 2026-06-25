import { Tabs } from 'expo-router';
import { StyleSheet, Text, Platform } from 'react-native';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true, // Aktifkan sistem label bawaan agar posisinya presisi
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabBarItem,
        tabBarActiveBackgroundColor: '#F0F5FF', // Efek latar belakang aktif otomatis
        tabBarInactiveBackgroundColor: 'transparent',
      }}
    >
      {/* 1. TAB DASHBOARD */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarLabel: ({ focused }) => (
            <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>Dashboard</Text>
          ),
          tabBarIcon: () => <Text style={styles.tabIcon}>🏠</Text>,
        }}
      />

      {/* 2. TAB KEBUTUHAN AIR */}
      <Tabs.Screen
        name="hydration"
        options={{
          title: 'Asupan Air',
          tabBarLabel: ({ focused }) => (
            <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>Asupan Air</Text>
          ),
          tabBarIcon: () => <Text style={styles.tabIcon}>💧</Text>,
        }}
      />

      {/* 3. TAB PROGRES & RIWAYAT (MENGGANTIKAN WORKOUT) */}
      <Tabs.Screen
        name="add-workout"
        options={{
          title: 'Progres',
          tabBarLabel: ({ focused }) => (
            <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>Progres</Text>
          ),
          tabBarIcon: () => <Text style={styles.tabIcon}>📊</Text>,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70, // Menambah sedikit tinggi agar teks tidak terpotong ke bawah screen
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F2F5',
    paddingBottom: 6,
    paddingTop: 6,
    // Efek Bayangan / Shadow
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0px -4px 16px rgba(0, 0, 0, 0.04)',
      },
    }),
  },
  tabBarItem: {
    marginVertical: 4,
    marginHorizontal: 16,
    borderRadius: 12,
    paddingVertical: 4,
  },
  tabIcon: {
    fontSize: 20,
    textAlign: 'center',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#7A869A',
    marginTop: 2,
    textAlign: 'center',
  },
  tabLabelActive: {
    color: '#0052FF',
    fontWeight: '700',
  },
});