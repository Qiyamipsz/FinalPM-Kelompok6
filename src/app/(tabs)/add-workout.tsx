import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppContext } from '../../hooks/use-app-context';

// Label emoji untuk jenis aktivitas
const ACTIVITY_LABELS: Record<string, string> = {
  'Lari / Jogging': '🏃‍♂️ Lari / Jogging',
  Bersepeda: '🚴‍♂️ Bersepeda',
  Berenang: '🏊‍♂️ Berenang',
  'Angkat Beban (Gym)': '🏋️‍♂️ Angkat Beban (Gym)',
  'Jalan Santai': '🚶‍♂️ Jalan Santai',
  'Yoga / Stretching': '🧘‍♂️ Yoga / Stretching',
};

export default function ProgressScreen() {
  const { workouts, getStreak, user } = useAppContext();

  // Akumulasi total kalori dan sesi per jenis aktivitas
  const activitySummary = workouts.reduce(
    (acc: { activity: string; calories: number; sessions: number }[], current) => {
      const found = acc.find((item) => item.activity === current.activity);
      if (found) {
        found.calories += current.calories;
        found.sessions += 1;
      } else {
        acc.push({ activity: current.activity, calories: current.calories, sessions: 1 });
      }
      return acc;
    },
    []
  );

  // Skala grafik batang
  const maxCalories =
    activitySummary.reduce((max, item) => (item.calories > max ? item.calories : max), 0) || 1;
  const totalBurned = workouts.reduce((sum, item) => sum + item.calories, 0);
  const totalMinutes = workouts.reduce((sum, item) => sum + item.duration, 0);
  const streak = getStreak();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.mainContainer} contentContainerStyle={styles.scrollContent}>

        {/* HEADER */}
        <View style={styles.headerContainer}>
          <Text style={styles.title}>📊 Progres &amp; Analisis</Text>
          <Text style={styles.subtitle}>
            Pantau akumulasi pembakaran energi dari seluruh latihanmu hari ini.
          </Text>
        </View>

        {/* RINGKASAN TOTAL KALORI */}
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>TOTAL ENERGI TERBAKAR HARI INI</Text>
          <Text style={styles.totalValue}>
            {totalBurned} <Text style={styles.unit}>kcal</Text>
          </Text>
          <Text style={styles.totalSubtext}>
            Dari {workouts.length} sesi • Total {totalMinutes} menit latihan
          </Text>
        </View>

        {/* KARTU STATISTIK RINGKASAN */}
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statEmoji}>🏋️‍♂️</Text>
            <Text style={styles.statValue}>{workouts.length}</Text>
            <Text style={styles.statLabel}>Sesi</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statEmoji}>⏱️</Text>
            <Text style={styles.statValue}>{totalMinutes}</Text>
            <Text style={styles.statLabel}>Menit</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statEmoji}>🔥</Text>
            <Text style={styles.statValue}>{streak}</Text>
            <Text style={styles.statLabel}>Hari Streak</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statEmoji}>⚡</Text>
            <Text style={styles.statValue}>
              {workouts.length > 0 ? Math.round(totalBurned / workouts.length) : 0}
            </Text>
            <Text style={styles.statLabel}>Rerata kcal</Text>
          </View>
        </View>

        {/* GRAFIK BATANG — DISTRIBUSI KALORI PER AKTIVITAS */}
        <Text style={styles.sectionTitle}>🔥 Distribusi Kalori Per Aktivitas</Text>
        <View style={styles.chartCard}>
          {activitySummary.length === 0 ? (
            <View style={styles.emptyChart}>
              <Text style={styles.emptyChartEmoji}>📊</Text>
              <Text style={styles.emptyText}>Belum ada data aktivitas untuk ditampilkan.</Text>
            </View>
          ) : (
            activitySummary.map((item, index) => {
              const barWidthPercent = (item.calories / maxCalories) * 100;
              const COLORS = ['#0052FF', '#36B37E', '#FF5630', '#FFAB00', '#6554C0', '#00B8D9'];
              const barColor = COLORS[index % COLORS.length];

              return (
                <View key={index} style={styles.chartRow}>
                  <Text style={styles.chartLabel} numberOfLines={1}>
                    {item.activity}
                  </Text>
                  <View style={styles.barContainer}>
                    <View
                      style={[
                        styles.actualBar,
                        { width: `${Math.max(barWidthPercent, 12)}%`, backgroundColor: barColor },
                      ]}
                    >
                      <Text style={styles.barText}>{item.calories} kcal</Text>
                    </View>
                  </View>
                  <Text style={styles.sessionCount}>{item.sessions}x</Text>
                </View>
              );
            })
          )}
        </View>

        {/* LOG RIWAYAT LENGKAP */}
        <Text style={styles.sectionTitle}>📜 Log Riwayat Latihan</Text>
        {workouts.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🏃‍♂️</Text>
            <Text style={styles.emptyStateText}>
              Belum ada riwayat aktivitas.{'\n'}Tambahkan latihan pertamamu di tab Dashboard!
            </Text>
          </View>
        ) : (
          [...workouts].reverse().map((item) => (
            <View key={item.id} style={styles.historyItem}>
              <View style={styles.dotIndicator} />
              <View style={styles.historyDetails}>
                <Text style={styles.historyActivity}>
                  {ACTIVITY_LABELS[item.activity] || item.activity}
                </Text>
                <Text style={styles.historyMeta}>{item.duration} menit sesi latihan</Text>
              </View>
              <Text style={styles.historyCalories}>+{item.calories} kcal</Text>
            </View>
          ))
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FAFBFC' },
  mainContainer: { flex: 1, backgroundColor: '#FAFBFC' },
  scrollContent: { padding: 24, paddingBottom: 100 },

  // Header
  headerContainer: { marginBottom: 20 },
  title: { fontSize: 24, fontWeight: '800', color: '#172B4D' },
  subtitle: { fontSize: 14, color: '#7A869A', marginTop: 4, lineHeight: 20 },

  // Total Card
  totalCard: { backgroundColor: '#36B37E', borderRadius: 20, padding: 20, marginBottom: 16 },
  totalLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 4 },
  totalValue: { color: '#FFFFFF', fontSize: 40, fontWeight: '800', marginVertical: 4 },
  unit: { fontSize: 16, fontWeight: '500' },
  totalSubtext: { color: 'rgba(255,255,255,0.9)', fontSize: 13 },

  // Stats Grid (2x2)
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  statBox: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8EDF2',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  statEmoji: { fontSize: 24, marginBottom: 6 },
  statValue: { fontSize: 24, fontWeight: '800', color: '#172B4D' },
  statLabel: { fontSize: 12, color: '#7A869A', fontWeight: '500', marginTop: 2 },

  // Section Title
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#172B4D', marginBottom: 12, marginTop: 4 },

  // Bar Chart
  chartCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EDF2', borderRadius: 16, padding: 16, marginBottom: 24 },
  chartRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
  chartLabel: { width: 90, fontSize: 12, color: '#172B4D', fontWeight: '600' },
  barContainer: { flex: 1, height: 26, backgroundColor: '#F4F5F7', borderRadius: 6, marginHorizontal: 8, overflow: 'hidden', justifyContent: 'center' },
  actualBar: { height: '100%', borderRadius: 6, justifyContent: 'center', paddingLeft: 8 },
  barText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  sessionCount: { width: 24, fontSize: 12, color: '#7A869A', textAlign: 'right', fontWeight: '700' },
  emptyChart: { alignItems: 'center', padding: 20 },
  emptyChartEmoji: { fontSize: 32, marginBottom: 8 },
  emptyText: { color: '#7A869A', fontStyle: 'italic', textAlign: 'center' },

  // History List
  historyItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 16, borderRadius: 14, borderWidth: 1, borderColor: '#E8EDF2', marginBottom: 10 },
  dotIndicator: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#0052FF', marginRight: 12 },
  historyDetails: { flex: 1 },
  historyActivity: { fontSize: 15, fontWeight: '700', color: '#172B4D' },
  historyMeta: { fontSize: 12, color: '#7A869A', marginTop: 2 },
  historyCalories: { fontSize: 15, fontWeight: '700', color: '#36B37E' },

  // Empty State
  emptyState: { alignItems: 'center', paddingVertical: 32 },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  emptyStateText: { color: '#7A869A', fontStyle: 'italic', textAlign: 'center', lineHeight: 22 },
});