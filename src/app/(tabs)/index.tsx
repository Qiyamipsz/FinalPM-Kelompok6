import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  Alert,
  Platform,
  Share,
  Animated,
} from 'react-native';
import { useAppContext } from '../../hooks/use-app-context';
import { StatCard } from '../../components/StatCard';
import { PrimaryButton } from '../../components/PrimaryButton';

// ─── Daftar Aktivitas & Koefisien MET ─────────────────────────────────────────
const ACTIVITY_MET_LIST = [
  { label: '🏃‍♂️ Lari / Jogging', value: 'Lari / Jogging', met: 8.0 },
  { label: '🚴‍♂️ Bersepeda', value: 'Bersepeda', met: 6.0 },
  { label: '🏊‍♂️ Berenang', value: 'Berenang', met: 7.0 },
  { label: '🏋️‍♂️ Angkat Beban (Gym)', value: 'Angkat Beban (Gym)', met: 4.0 },
  { label: '🚶‍♂️ Jalan Santai', value: 'Jalan Santai', met: 3.3 },
  { label: '🧘‍♂️ Yoga / Stretching', value: 'Yoga / Stretching', met: 2.5 },
];

export default function DashboardScreen() {
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const {
    user,
    logoutUser,
    workouts,
    yesterdayWorkouts,
    waterIntake,
    targetWater,
    historyWater,
    deleteWorkout,
    editWorkout,
    addWorkout,
    getBMI,
    getBMICategory,
    getStreak,
  } = useAppContext();

  const [selectedTab, setSelectedTab] = useState<'today' | 'yesterday'>('today');
  const userWeight = user?.weight || 60;

  // ─── State: Form Tambah Aktivitas ─────────────────────────────────────────
  const [isAddMode, setIsAddMode] = useState(false);
  const [newActivity, setNewActivity] = useState(ACTIVITY_MET_LIST[0].value);
  const [newDuration, setNewDuration] = useState('');
  const [calculatedAddCalories, setCalculatedAddCalories] = useState(0);
  const [showAddDropdown, setShowAddDropdown] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // ─── State: Modal Edit Aktivitas ──────────────────────────────────────────
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<string | null>(null);
  const [editActivity, setEditActivity] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [calculatedEditCalories, setCalculatedEditCalories] = useState(0);
  const [showEditDropdown, setShowEditDropdown] = useState(false);

  // ─── Pilih Data Berdasarkan Tab ───────────────────────────────────────────
  const activeWorkouts = selectedTab === 'today' ? workouts : yesterdayWorkouts;
  const activeWater = selectedTab === 'today' ? waterIntake : historyWater;

  // ─── Kalkulasi Statistik ──────────────────────────────────────────────────
  const totalCalories = activeWorkouts.reduce((sum, item) => sum + item.calories, 0);
  const totalSessions = activeWorkouts.length;
  const averageCalories = totalSessions > 0 ? Math.round(totalCalories / totalSessions) : 0;

  // ─── BMI & Streak ─────────────────────────────────────────────────────────
  const bmi = getBMI();
  const bmiCategory = getBMICategory();
  const streak = getStreak();

  // ─── Live Kalori Otomatis: Form Tambah ───────────────────────────────────
  useEffect(() => {
    const selected = ACTIVITY_MET_LIST.find((a) => a.value === newActivity);
    const durationMin = parseFloat(newDuration) || 0;
    if (selected && durationMin > 0) {
      const cal = Math.round((selected.met * 3.5 * userWeight) / 200 * durationMin);
      setCalculatedAddCalories(cal);
    } else {
      setCalculatedAddCalories(0);
    }
  }, [newActivity, newDuration, userWeight]);

  // ─── Live Kalori Otomatis: Form Edit ─────────────────────────────────────
  useEffect(() => {
    const selected = ACTIVITY_MET_LIST.find((a) => a.value === editActivity);
    const durationMin = parseFloat(editDuration) || 0;
    if (selected && durationMin > 0) {
      const cal = Math.round((selected.met * 3.5 * userWeight) / 200 * durationMin);
      setCalculatedEditCalories(cal);
    } else {
      setCalculatedEditCalories(0);
    }
  }, [editActivity, editDuration, userWeight]);

  // ─── Handler: Simpan Aktivitas Baru ──────────────────────────────────────
  const handleAddNewWorkout = async () => {
    if (!newDuration.trim() || calculatedAddCalories <= 0) {
      Alert.alert('Data Tidak Valid', 'Masukkan durasi latihan yang benar!');
      return;
    }
    setIsSaving(true);
    await addWorkout(newActivity, parseInt(newDuration), calculatedAddCalories);
    setIsSaving(false);
    setNewDuration('');
    setIsAddMode(false);
  };

  // ─── Handler: Buka Modal Edit ─────────────────────────────────────────────
  const openEditModal = (item: (typeof workouts)[0]) => {
    setSelectedWorkoutId(item.id);
    setEditActivity(item.activity);
    setEditDuration(item.duration.toString());
    setIsEditModalVisible(true);
  };

  // ─── Handler: Simpan Hasil Edit ───────────────────────────────────────────
  const handleSaveEditedWorkout = async () => {
    if (!editDuration.trim() || calculatedEditCalories <= 0) {
      Alert.alert('Data Tidak Valid', 'Masukkan durasi latihan yang benar!');
      return;
    }
    if (selectedWorkoutId) {
      await editWorkout(selectedWorkoutId, editActivity, editDuration, calculatedEditCalories);
    }
    setIsEditModalVisible(false);
  };

  // ─── Handler: Hapus Aktivitas ─────────────────────────────────────────────
  const triggerDelete = (id: string) => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Apakah Anda yakin ingin menghapus aktivitas ini?');
      if (confirmed) deleteWorkout(id);
    } else {
      Alert.alert(
        'Hapus Aktivitas',
        'Apakah Anda yakin ingin menghapus aktivitas olahraga ini?',
        [
          { text: 'Batal', style: 'cancel' },
          { text: 'Hapus', style: 'destructive', onPress: () => deleteWorkout(id) },
        ]
      );
    }
  };

  // ─── Handler: Bagikan Progress ────────────────────────────────────────────
  const handleShare = async () => {
    try {
      await Share.share({
        message:
          `🏃 FitLifeApp — Progress ${user?.username || 'Saya'} Hari Ini!\n\n` +
          `🔥 Kalori Terbakar: ${totalCalories} kcal\n` +
          `💧 Air Diminum: ${waterIntake} ml\n` +
          `🏋️ Total Sesi: ${totalSessions} sesi\n` +
          `⚡ Streak: ${streak} hari berturut-turut\n\n` +
          `#FitLifeApp #HealthyLifestyle`,
      });
    } catch {
      // Share dibatalkan user — tidak perlu ditangani
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>

      {/* 1. TOP BAR: Tab Pilihan + Tombol Logout */}
      <View style={styles.topBarRow}>
        <View style={styles.tabSelectorContainer}>
          <TouchableOpacity
            style={[styles.tabButton, selectedTab === 'today' && styles.activeTabButton]}
            onPress={() => setSelectedTab('today')}
          >
            <Text style={[styles.tabButtonText, selectedTab === 'today' && styles.activeTabButtonText]}>
              Hari Ini
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, selectedTab === 'yesterday' && styles.activeTabButton]}
            onPress={() => setSelectedTab('yesterday')}
          >
            <Text style={[styles.tabButtonText, selectedTab === 'yesterday' && styles.activeTabButtonText]}>
              Kemarin
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={logoutUser}>
          <Text style={styles.logoutText}>🚪 Keluar</Text>
        </TouchableOpacity>
      </View>

      <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }}>
      {/* 2. BANNER SAPAAN + STREAK */}
      <View style={styles.welcomeBanner}>
        <View style={styles.welcomeRow}>
          <Text style={styles.welcomeText}>👋 Halo, {user?.username || 'Pengguna'}!</Text>
          {streak > 0 && (
            <View style={styles.streakBadge}>
              <Text style={styles.streakText}>🔥 {streak} Hari</Text>
            </View>
          )}
        </View>
        <Text style={styles.bannerText}>
          {streak > 0
            ? `🏆 Luar biasa! Sudah ${streak} hari berturut-turut berolahraga!`
            : '💪 Yuk mulai catat aktivitasmu hari ini!'}
        </Text>
      </View>

      {/* 3. KARTU KALORI UTAMA */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryHeader}>
          <Text style={styles.summaryTitle}>KALORI TERBAKAR</Text>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>Live</Text>
          </View>
        </View>
        <Text style={styles.caloriesNumber}>
          {totalCalories} <Text style={styles.unitText}>kcal</Text>
        </Text>
        <View style={styles.summaryFooterRow}>
          <Text style={styles.summarySubtext}>{totalSessions} sesi • rerata {averageCalories} kcal/sesi</Text>
          <TouchableOpacity onPress={handleShare} style={styles.shareButton}>
            <Text style={styles.shareButtonText}>📤 Bagikan</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 4. KARTU BMI (Muncul jika ada data tinggi badan) */}
      {bmi !== null && bmiCategory !== null && (
        <View style={[styles.bmiCard, { borderLeftColor: bmiCategory.color }]}>
          <View style={styles.bmiLeft}>
            <Text style={styles.bmiLabel}>INDEKS MASSA TUBUH (BMI)</Text>
            <Text style={[styles.bmiValue, { color: bmiCategory.color }]}>{bmi}</Text>
            <Text style={styles.bmiCategory}>
              {bmiCategory.emoji} {bmiCategory.label}
            </Text>
          </View>
          <View style={styles.bmiRight}>
            <Text style={styles.bmiScaleText}>{'< 18.5 Underweight'}</Text>
            <Text style={styles.bmiScaleText}>18.5–24.9 Normal ✅</Text>
            <Text style={styles.bmiScaleText}>25–29.9 Overweight</Text>
            <Text style={styles.bmiScaleText}>{'≥ 30 Obesitas'}</Text>
          </View>
        </View>
      )}

      {/* 5. KARTU AIR + STATISTIK */}
      <View style={styles.waterCard}>
        <View style={styles.waterHeader}>
          <Text style={styles.waterTitle}>💧 HIDRASI HARIAN</Text>
          <Text style={styles.waterProgress}>
            {activeWater || 0} / {targetWater || 2000} ml
          </Text>
        </View>
        <View style={styles.waterTrack}>
          <View
            style={[
              styles.waterFill,
              { width: `${Math.min((activeWater / (targetWater || 2000)) * 100, 100)}%` },
            ]}
          />
        </View>
      </View>

      <View style={styles.statsRow}>
        <StatCard emoji="🏃‍♂️" label="Total Sesi" value={totalSessions} unit="Sesi" />
        <StatCard emoji="🔥" label="Rerata Kalori" value={averageCalories} unit="kcal" valueColor="#FF5630" />
      </View>

      {/* 6. SEKSI AKTIVITAS */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>
          {selectedTab === 'today' ? 'Aktivitas Hari Ini' : 'Aktivitas Kemarin'}
        </Text>
        {selectedTab === 'today' && (
          <TouchableOpacity
            style={styles.toggleAddButton}
            onPress={() => setIsAddMode(!isAddMode)}
          >
            <Text style={styles.toggleAddButtonText}>
              {isAddMode ? '✖️ Batal' : '➕ Tambah'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* FORM TAMBAH AKTIVITAS */}
      {isAddMode && selectedTab === 'today' && (
        <View style={styles.inlineFormCard}>
          <Text style={styles.inputLabel}>Jenis Aktivitas</Text>
          <TouchableOpacity
            style={styles.dropdownTrigger}
            onPress={() => setShowAddDropdown(!showAddDropdown)}
          >
            <Text style={styles.dropdownTriggerText}>
              {ACTIVITY_MET_LIST.find((a) => a.value === newActivity)?.label}
            </Text>
            <Text style={styles.dropdownArrow}>{showAddDropdown ? '▲' : '▼'}</Text>
          </TouchableOpacity>

          {showAddDropdown && (
            <View style={styles.dropdownContainer}>
              {ACTIVITY_MET_LIST.map((act) => (
                <TouchableOpacity
                  key={act.value}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setNewActivity(act.value);
                    setShowAddDropdown(false);
                  }}
                >
                  <Text style={styles.dropdownItemText}>{act.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <Text style={styles.inputLabel}>Durasi Latihan (Menit)</Text>
          <TextInput
            style={styles.textInput}
            value={newDuration}
            onChangeText={setNewDuration}
            keyboardType="numeric"
            placeholder="Contoh: 30"
            placeholderTextColor="#97A0AF"
          />

          <View style={styles.autoCalorieContainer}>
            <Text style={styles.autoCalorieLabel}>🔥 Estimasi Energi Terbakar (Otomatis):</Text>
            <Text style={styles.autoCalorieValue}>{calculatedAddCalories} kcal</Text>
            <Text style={styles.weightHint}>
              *Dihitung berdasarkan berat badan Anda ({userWeight} kg) dengan rumus MET
            </Text>
          </View>

          <PrimaryButton
            label="Simpan Aktivitas"
            onPress={handleAddNewWorkout}
            isLoading={isSaving}
            color="#36B37E"
          />
        </View>
      )}

      {/* DAFTAR AKTIVITAS */}
      {activeWorkouts.length > 0 ? (
        activeWorkouts.map((item) => (
          <View key={item.id} style={styles.workoutItem}>
            <View style={styles.workoutDetailsContainer}>
              <Text style={styles.workoutActivity}>
                {ACTIVITY_MET_LIST.find((a) => a.value === item.activity)?.label || item.activity}
              </Text>
              <Text style={styles.workoutDetail}>
                {item.duration} Menit • {item.calories} kcal
              </Text>
            </View>
            {selectedTab === 'today' && (
              <View style={styles.actionContainer}>
                <TouchableOpacity style={styles.editButton} onPress={() => openEditModal(item)}>
                  <Text style={styles.actionButtonText}>✏️ Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteButton} onPress={() => triggerDelete(item.id)}>
                  <Text style={styles.actionButtonText}>🗑️ Hapus</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))
      ) : (
        !isAddMode && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>{selectedTab === 'today' ? '🏃‍♂️' : '📅'}</Text>
            <Text style={styles.emptyText}>
              {selectedTab === 'today'
                ? 'Belum ada aktivitas hari ini.\nTekan ➕ Tambah untuk mulai!'
                : 'Tidak ada aktivitas yang tercatat kemarin.'}
            </Text>
          </View>
        )
      )}
      </Animated.View>

      {/* MODAL EDIT AKTIVITAS */}
      <Modal visible={isEditModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>🛠️ Edit Aktivitas</Text>

            <Text style={styles.inputLabel}>Jenis Aktivitas</Text>
            <TouchableOpacity
              style={styles.dropdownTrigger}
              onPress={() => setShowEditDropdown(!showEditDropdown)}
            >
              <Text style={styles.dropdownTriggerText}>
                {ACTIVITY_MET_LIST.find((a) => a.value === editActivity)?.label || editActivity}
              </Text>
              <Text style={styles.dropdownArrow}>{showEditDropdown ? '▲' : '▼'}</Text>
            </TouchableOpacity>

            {showEditDropdown && (
              <View style={styles.dropdownContainer}>
                {ACTIVITY_MET_LIST.map((act) => (
                  <TouchableOpacity
                    key={act.value}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setEditActivity(act.value);
                      setShowEditDropdown(false);
                    }}
                  >
                    <Text style={styles.dropdownItemText}>{act.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Text style={styles.inputLabel}>Durasi Latihan (Menit)</Text>
            <TextInput
              style={styles.textInput}
              value={editDuration}
              onChangeText={setEditDuration}
              keyboardType="numeric"
              placeholder="Contoh: 30"
              placeholderTextColor="#97A0AF"
            />

            <View style={[styles.autoCalorieContainer, { marginTop: 16 }]}>
              <Text style={styles.autoCalorieLabel}>🔥 Estimasi Baru (Otomatis):</Text>
              <Text style={styles.autoCalorieValue}>{calculatedEditCalories} kcal</Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelModalButton}
                onPress={() => setIsEditModalVisible(false)}
              >
                <Text style={styles.cancelModalButtonText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveModalButton} onPress={handleSaveEditedWorkout}>
                <Text style={styles.saveModalButtonText}>Simpan Perubahan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFBFC' },
  scrollContent: { padding: 24, paddingBottom: 120 },

  // Top Bar
  topBarRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  tabSelectorContainer: { flexDirection: 'row', backgroundColor: '#F4F5F7', padding: 4, borderRadius: 12 },
  tabButton: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 10 },
  activeTabButton: { backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  tabButtonText: { fontSize: 14, fontWeight: '600', color: '#7A869A' },
  activeTabButtonText: { color: '#0052FF' },
  logoutButton: { backgroundColor: '#FFEBEB', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  logoutText: { color: '#FF5630', fontSize: 13, fontWeight: '700' },

  // Welcome Banner
  welcomeBanner: { marginBottom: 20 },
  welcomeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  welcomeText: { fontSize: 24, fontWeight: '800', color: '#172B4D' },
  streakBadge: { backgroundColor: '#FFF3E0', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: '#FFE0B2' },
  streakText: { color: '#E65100', fontSize: 12, fontWeight: '800' },
  bannerText: { fontSize: 14, color: '#7A869A', marginTop: 2 },

  // Calorie Card
  summaryCard: { backgroundColor: '#0052FF', borderRadius: 20, padding: 24, marginBottom: 16 },
  summaryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  summaryTitle: { color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#36B37E', marginRight: 6 },
  liveText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  caloriesNumber: { color: '#FFFFFF', fontSize: 52, fontWeight: '800', marginVertical: 8 },
  unitText: { fontSize: 20, fontWeight: '500' },
  summaryFooterRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summarySubtext: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  shareButton: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  shareButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },

  // BMI Card
  bmiCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', borderWidth: 1, borderColor: '#E8EDF2', borderLeftWidth: 5 },
  bmiLeft: { flex: 1 },
  bmiLabel: { fontSize: 10, fontWeight: '700', color: '#7A869A', letterSpacing: 0.8, marginBottom: 4 },
  bmiValue: { fontSize: 40, fontWeight: '800', lineHeight: 44 },
  bmiCategory: { fontSize: 14, fontWeight: '700', color: '#172B4D', marginTop: 4 },
  bmiRight: { justifyContent: 'center', paddingLeft: 16 },
  bmiScaleText: { fontSize: 10, color: '#97A0AF', lineHeight: 16 },

  // Water Card
  waterCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EDF2', borderRadius: 16, padding: 16, marginBottom: 16 },
  waterHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  waterTitle: { fontSize: 12, fontWeight: '700', color: '#7A869A', letterSpacing: 0.5 },
  waterProgress: { fontSize: 14, fontWeight: '700', color: '#0052FF' },
  waterTrack: { height: 8, backgroundColor: '#EBF3FF', borderRadius: 4, overflow: 'hidden' },
  waterFill: { height: '100%', backgroundColor: '#0052FF', borderRadius: 4 },

  // Stats Row (using StatCard component)
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24, gap: 12 },

  // Section Header
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#172B4D' },
  toggleAddButton: { backgroundColor: '#0052FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  toggleAddButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },

  // Add Form
  inlineFormCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DFE1E6', borderRadius: 16, padding: 16, marginBottom: 16 },
  dropdownTrigger: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F4F5F7', padding: 12, borderRadius: 10, marginTop: 4, marginBottom: 8 },
  dropdownTriggerText: { fontSize: 15, color: '#172B4D', fontWeight: '500' },
  dropdownArrow: { fontSize: 10, color: '#7A869A' },
  dropdownContainer: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DFE1E6', borderRadius: 10, marginBottom: 12, overflow: 'hidden' },
  dropdownItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#F4F5F7' },
  dropdownItemText: { fontSize: 14, color: '#172B4D' },
  inputLabel: { fontSize: 12, fontWeight: '700', color: '#7A869A', marginTop: 6 },
  textInput: { backgroundColor: '#F4F5F7', borderRadius: 10, padding: 12, fontSize: 15, color: '#172B4D', marginTop: 4, marginBottom: 12 },
  autoCalorieContainer: { backgroundColor: '#FFF9E6', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#FFE399', marginBottom: 16 },
  autoCalorieLabel: { fontSize: 12, fontWeight: '700', color: '#B27D00' },
  autoCalorieValue: { fontSize: 24, fontWeight: '800', color: '#FFAB00', marginVertical: 4 },
  weightHint: { fontSize: 11, color: '#7A869A', fontStyle: 'italic' },

  // Workout List Items
  workoutItem: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#E8EDF2', marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  workoutDetailsContainer: { flex: 1 },
  workoutActivity: { fontSize: 15, fontWeight: '700', color: '#172B4D' },
  workoutDetail: { fontSize: 13, color: '#7A869A', marginTop: 4 },
  actionContainer: { flexDirection: 'row', gap: 8, marginLeft: 12 },
  editButton: { backgroundColor: '#EAEFFF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  deleteButton: { backgroundColor: '#FFEBEB', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  actionButtonText: { fontSize: 12, fontWeight: '600', color: '#172B4D' },

  // Empty State
  emptyContainer: { alignItems: 'center', paddingVertical: 32 },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  emptyText: { color: '#7A869A', fontStyle: 'italic', textAlign: 'center', lineHeight: 22 },

  // Edit Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#FFFFFF', width: '88%', maxWidth: 420, borderRadius: 20, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#172B4D', marginBottom: 12 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 24 },
  cancelModalButton: { padding: 10 },
  cancelModalButtonText: { color: '#7A869A', fontWeight: '600', fontSize: 14 },
  saveModalButton: { backgroundColor: '#0052FF', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10 },
  saveModalButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});