import React, { useContext } from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { AppContext } from '../../context/AppContext';

export default function ProgressScreen() {
  const { workouts } = useContext(AppContext) as any;

  // Mengelompokkan akumulasi total kalori dan sesi per jenis aktivitas secara otomatis
  const activitySummary = workouts.reduce((acc: any, current: any) => {
    const found = acc.find((item: any) => item.activity === current.activity);
    if (found) {
      found.calories += current.calories;
      found.sessions += 1;
    } else {
      acc.push({ activity: current.activity, calories: current.calories, sessions: 1 });
    }
    return acc;
  }, []);

  // Menghitung batas maksimum energi untuk skala grafik batang agar responsif
  const maxCalories = activitySummary.reduce((max: number, item: any) => item.calories > max ? item.calories : max, 0) || 1;
  const totalBurned = workouts.reduce((sum: number, item: any) => sum + item.calories, 0);

  return (
    <ScrollView style={styles.mainContainer} contentContainerStyle={styles.scrollContent}>
      
      {/* HEADER HALAMAN */}
      <View style={styles.headerContainer}>
        <Text style={styles.title}>📊 Progres & Analisis</Text>
        <Text style={styles.subtitle}>Pantau akumulasi pembakaran energi dari seluruh latihanmu.</Text>
      </View>

      {/* RINGKASAN TOTAL */}
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>TOTAL ENERGI TERBAKAR</Text>
        <Text style={styles.totalValue}>{totalBurned} <Text style={styles.unit}>kcal</Text></Text>
        <Text style={styles.totalSubtext}>Tercatat dari total {workouts.length} sesi aktivitas fisik</Text>
      </View>

      {/* STATISTIK VISUAL GRAFIK BATANG */}
      <Text style={styles.sectionTitle}>🔥 Distribusi Kalori Per Aktivitas</Text>
      <View style={styles.chartCard}>
        {activitySummary.length === 0 ? (
          <Text style={styles.emptyText}>Belum ada akumulasi data untuk dimuat ke grafik.</Text>
        ) : (
          activitySummary.map((item: any, index: number) => {
            // Lebar relatif batang grafik
            const barWidthPercent = (item.calories / maxCalories) * 100;

            return (
              <View key={index} style={styles.chartRow}>
                <Text style={styles.chartLabel} numberOfLines={1}>{item.activity}</Text>
                <View style={styles.barContainer}>
                  <View style={[styles.actualBar, { width: `${Math.max(barWidthPercent, 12)}%` }]}>
                    <Text style={styles.barText}>{item.calories} kcal</Text>
                  </View>
                </View>
                <Text style={styles.sessionCount}>{item.sessions}x</Text>
              </View>
            );
          })
        )}
      </View>

      {/* LOG RIWAYAT URUTAN AKTIVITAS */}
      <Text style={styles.sectionTitle}>📜 Log Riwayat Latihan Lengkap</Text>
      {workouts.length === 0 ? (
        <Text style={styles.emptyText}>Belum ada riwayat aktivitas yang tersimpan.</Text>
      ) : (
        [...workouts].reverse().map((item: any) => (
          <View key={item.id} style={styles.historyItem}>
            <View style={styles.dotIndicator} />
            <View style={styles.historyDetails}>
              <Text style={styles.historyActivity}>{item.activity}</Text>
              <Text style={styles.historyMeta}>{item.duration} Menit sesi latihan selesai</Text>
            </View>
            <Text style={styles.historyCalories}>+{item.calories} kcal</Text>
          </View>
        ))
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FAFBFC' },
  scrollContent: { padding: 24, paddingBottom: 90 },
  headerContainer: { marginBottom: 20 },
  title: { fontSize: 24, fontWeight: '800', color: '#172B4D' },
  subtitle: { fontSize: 14, color: '#7A869A', marginTop: 4, lineHeight: 20 },
  
  // Total Accumulation Card
  totalCard: { backgroundColor: '#36B37E', borderRadius: 20, padding: 20, marginBottom: 24 },
  totalLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  totalValue: { color: '#FFFFFF', fontSize: 36, fontWeight: '800', marginVertical: 6 },
  unit: { fontSize: 16, fontWeight: '500' },
  totalSubtext: { color: '#FFFFFF', fontSize: 13, opacity: 0.9 },

  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#172B4D', marginBottom: 12, marginTop: 12 },
  
  // Bar Chart Layout
  chartCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EDF2', borderRadius: 16, padding: 16, marginBottom: 24 },
  chartRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
  chartLabel: { width: 100, fontSize: 13, color: '#172B4D', fontWeight: '600' },
  barContainer: { flex: 1, height: 24, backgroundColor: '#F4F5F7', borderRadius: 6, marginHorizontal: 8, overflow: 'hidden', justifyContent: 'center' },
  actualBar: { height: '100%', backgroundColor: '#0052FF', borderRadius: 6, justifyContent: 'center', paddingLeft: 8 },
  barText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  sessionCount: { width: 24, fontSize: 12, color: '#7A869A', textAlign: 'right', fontWeight: '600' },

  // History List Layout
  historyItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 16, borderRadius: 14, borderWidth: 1, borderColor: '#E8EDF2', marginBottom: 10 },
  dotIndicator: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#0052FF', marginRight: 12 },
  historyDetails: { flex: 1 },
  historyActivity: { fontSize: 15, fontWeight: '700', color: '#172B4D' },
  historyMeta: { fontSize: 12, color: '#7A869A', marginTop: 2 },
  historyCalories: { fontSize: 15, fontWeight: '700', color: '#36B37E' },
  emptyText: { color: '#7A869A', fontStyle: 'italic', textAlign: 'center', padding: 20 }
});