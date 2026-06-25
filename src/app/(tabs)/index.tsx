import React, { useContext, useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Modal, TextInput, Alert, Platform } from 'react-native';
import { AppContext } from '../../context/AppContext';

// Daftar koefisien MET untuk kalkulasi kalori otomatis
const ACTIVITY_MET_LIST = [
  { label: '🏃‍♂️ Lari / Jogging', value: 'Lari / Jogging', met: 8.0 },
  { label: '🚴‍♂️ Bersepeda', value: 'Bersepeda', met: 6.0 },
  { label: '🏊‍♂️ Berenang', value: 'Berenang', met: 7.0 },
  { label: '🏋️‍♂️ Angkat Beban (Gym)', value: 'Angkat Beban (Gym)', met: 4.0 },
  { label: '🚶‍♂️ Jalan Santai', value: 'Jalan Santai', met: 3.3 },
  { label: '🧘‍♂️ Yoga / Stretching', value: 'Yoga / Stretching', met: 2.5 },
];

export default function DashboardScreen() {
  const { user, logoutUser, workouts, waterIntake, targetWater, deleteWorkout, editWorkout, addWorkout } = useContext(AppContext) as any;
  const [selectedTab, setSelectedTab] = useState('today');

  // Ambil berat badan user secara dinamis dari profil (default 60kg jika belum diatur)
  const userWeight = user?.weight || 60;

  // State untuk Tambah Aktivitas Baru (Langsung di Dashboard)
  const [isAddMode, setIsAddMode] = useState(false);
  const [newActivity, setNewActivity] = useState(ACTIVITY_MET_LIST[0].value);
  const [newDuration, setNewDuration] = useState('');
  const [calculatedAddCalories, setCalculatedAddCalories] = useState(0);
  const [showAddDropdown, setShowAddDropdown] = useState(false);

  // State untuk Modal Edit Aktivitas
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [selectedWorkoutId, setSelectedWorkoutId] = useState(null);
  const [editActivity, setEditActivity] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [calculatedEditCalories, setCalculatedEditCalories] = useState(0);
  const [showEditDropdown, setShowEditDropdown] = useState(false);

  // Kalkulasi total skor dashboard
  const totalCalories = workouts.reduce((sum: number, item: any) => sum + item.calories, 0);
  const totalSessions = workouts.length;
  const averageCalories = totalSessions > 0 ? Math.round(totalCalories / totalSessions) : 0;

  // Hitung otomatis kalori untuk form TAMBAH
  useEffect(() => {
    const selected = ACTIVITY_MET_LIST.find(a => a.value === newActivity);
    const durationMin = parseFloat(newDuration) || 0;
    if (selected && durationMin > 0) {
      const cal = Math.round(selected.met * 3.5 * userWeight / 200 * durationMin);
      setCalculatedAddCalories(cal);
    } else {
      setCalculatedAddCalories(0);
    }
  }, [newActivity, newDuration, userWeight]);

  // Hitung otomatis kalori untuk form EDIT
  useEffect(() => {
    const selected = ACTIVITY_MET_LIST.find(a => a.value === editActivity);
    const durationMin = parseFloat(editDuration) || 0;
    if (selected && durationMin > 0) {
      const cal = Math.round(selected.met * 3.5 * userWeight / 200 * durationMin);
      setCalculatedEditCalories(cal);
    } else {
      setCalculatedEditCalories(0);
    }
  }, [editActivity, editDuration, userWeight]);

  // Proses simpan data aktivitas baru
  const handleAddNewWorkout = () => {
    if (!newDuration.trim() || calculatedAddCalories <= 0) {
      alert('Masukkan durasi latihan dengan benar!');
      return;
    }
    addWorkout(newActivity, parseInt(newDuration), calculatedAddCalories);
    setNewDuration('');
    setIsAddMode(false);
  };

  // Pemicu Modal Edit
  const openEditModal = (item: any) => {
    setSelectedWorkoutId(item.id);
    setEditActivity(item.activity);
    setEditDuration(item.duration.toString());
    setIsEditModalVisible(true);
  };

  // Proses simpan hasil edit
  const handleSaveEditedWorkout = () => {
    if (!editDuration.trim() || calculatedEditCalories <= 0) {
      alert('Masukkan durasi latihan dengan benar!');
      return;
    }
    editWorkout(selectedWorkoutId, editActivity, editDuration, calculatedEditCalories);
    setIsEditModalVisible(false);
  };

  // Fungsi hapus data lintas platform (HP & Web Browser)
  const triggerDelete = (id: string) => {
    if (Platform.OS === 'web') {
      const confirmWeb = window.confirm("Apakah Anda yakin ingin menghapus aktivitas olahraga ini?");
      if (confirmWeb) deleteWorkout(id);
    } else {
      Alert.alert(
        "Hapus Aktivitas",
        "Apakah Anda yakin ingin menghapus aktivitas olahraga ini?",
        [
          { text: "Batal", style: "cancel" },
          { text: "Hapus", style: "destructive", onPress: () => deleteWorkout(id) }
        ]
      );
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      
      {/* 1. ATAS - TAB PEMILIHAN HARI & TOMBOL LOGOUT */}
      <View style={styles.topBarRow}>
        <View style={styles.tabSelectorContainer}>
          <TouchableOpacity style={[styles.tabButton, selectedTab === 'today' && styles.activeTabButton]} onPress={() => setSelectedTab('today')}>
            <Text style={[styles.tabButtonText, selectedTab === 'today' && styles.activeTabButtonText]}>Hari Ini</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tabButton, selectedTab === 'yesterday' && styles.activeTabButton]} onPress={() => setSelectedTab('yesterday')}>
            <Text style={[styles.tabButtonText, selectedTab === 'yesterday' && styles.activeTabButtonText]}>Kemarin</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={logoutUser}>
          <Text style={styles.logoutText}>🚪 Keluar</Text>
        </TouchableOpacity>
      </View>

      {/* 2. BANNER SAPAAN */}
      <View style={styles.welcomeBanner}>
        <Text style={styles.welcomeText}>👋 Halo, {user?.username || 'Pengguna'}!</Text>
        <Text style={styles.bannerText}>🏆 Luar biasa! Terus tingkatkan pembakaran kalorimu hari ini!</Text>
      </View>

      {/* 3. PAPAN SKOR KALORI */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryHeader}>
          <Text style={styles.summaryTitle}>KALORI YANG TERBAKAR</Text>
          <View style={styles.liveBadge}><View style={styles.liveDot} /><Text style={styles.liveText}>Live</Text></View>
        </View>
        <Text style={styles.caloriesNumber}>{selectedTab === 'today' ? totalCalories : 0} <Text style={styles.unitText}>kcal</Text></Text>
      </View>

      {/* 4. KEBUTUHAN AIR */}
      <View style={styles.waterCard}>
        <View style={styles.waterHeader}>
          <Text style={styles.waterTitle}>💧 KEBUTUHAN AIR HIDRASI</Text>
          <Text style={styles.waterProgress}>{selectedTab === 'today' ? (waterIntake || 0) : 0} / {targetWater || 2000} ml</Text>
        </View>
      </View>

      {/* 5. STATS ROW */}
      <View style={styles.statsRow}>
        <View style={styles.miniCard}>
          <Text style={styles.miniCardEmoji}>🏃‍♂️</Text>
          <View>
            <Text style={styles.miniCardLabel}>Total Sesi</Text>
            <Text style={styles.miniCardValue}>{selectedTab === 'today' ? totalSessions : 0} <Text style={styles.miniUnit}>Sesi</Text></Text>
          </View>
        </View>
        <View style={styles.miniCard}>
          <Text style={styles.miniCardEmoji}>🔥</Text>
          <View>
            <Text style={styles.miniCardLabel}>Rerata Kalori</Text>
            <Text style={styles.miniCardValue}>{selectedTab === 'today' ? averageCalories : 0} <Text style={styles.miniUnit}>kcal</Text></Text>
          </View>
        </View>
      </View>

      {/* 6. AREA DINAMIS: SEKSI TAMBAH / LIST AKTIVITAS */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>{selectedTab === 'today' ? 'Aktivitas Hari Ini' : 'Aktivitas Kemarin'}</Text>
        {selectedTab === 'today' && (
          <TouchableOpacity style={styles.toggleAddButton} onPress={() => setIsAddMode(!isAddMode)}>
            <Text style={styles.toggleAddButtonText}>{isAddMode ? '✖️ Batal' : '➕ Tambah Latihan'}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* FORM INPUT AKTIVITAS BARU (MENGGUNAKAN SELECTION DROPDOWN) */}
      {isAddMode && selectedTab === 'today' && (
        <View style={styles.inlineFormCard}>
          <Text style={styles.inputLabel}>Jenis Aktivitas</Text>
          <TouchableOpacity style={styles.dropdownTrigger} onPress={() => setShowAddDropdown(!showAddDropdown)}>
            <Text style={styles.dropdownTriggerText}>{ACTIVITY_MET_LIST.find(a => a.value === newActivity)?.label}</Text>
            <Text style={styles.dropdownArrow}>▼</Text>
          </TouchableOpacity>

          {showAddDropdown && (
            <View style={styles.dropdownContainer}>
              {ACTIVITY_MET_LIST.map((act) => (
                <TouchableOpacity key={act.value} style={styles.dropdownItem} onPress={() => { setNewActivity(act.value); setShowAddDropdown(false); }}>
                  <Text style={styles.dropdownItemText}>{act.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <Text style={styles.inputLabel}>Durasi Latihan (Menit)</Text>
          <TextInput style={styles.textInput} value={newDuration} onChangeText={setNewDuration} keyboardType="numeric" placeholder="Contoh: 30" />

          {/* KALORI OTOMATIS */}
          <View style={styles.autoCalorieContainer}>
            <Text style={styles.autoCalorieLabel}>🔥 Estimasi Energi Terbakar (Otomatis):</Text>
            <Text style={styles.autoCalorieValue}>{calculatedAddCalories} kcal</Text>
            <Text style={styles.weightHint}>*Dihitung berdasarkan berat badan Anda ({userWeight}kg)</Text>
          </View>

          <TouchableOpacity style={styles.submitWorkoutButton} onPress={handleAddNewWorkout}>
            <Text style={styles.submitWorkoutButtonText}>Simpan Aktivitas</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* DAFTAR DATA OLAHRAGA */}
      {selectedTab === 'today' && workouts.length > 0 ? (
        workouts.map((item: any) => (
          <View key={item.id} style={styles.workoutItem}>
            <View style={styles.workoutDetailsContainer}>
              <Text style={styles.workoutActivity}>
                {ACTIVITY_MET_LIST.find(a => a.value === item.activity)?.label || item.activity}
              </Text>
              <Text style={styles.workoutDetail}>{item.duration} Menit • {item.calories} kcal</Text>
            </View>
            <View style={styles.actionContainer}>
              <TouchableOpacity style={styles.editButton} onPress={() => openEditModal(item)}>
                <Text style={styles.actionButtonText}>✏️ Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteButton} onPress={() => triggerDelete(item.id)}>
                <Text style={styles.actionButtonText}>🗑️ Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      ) : (
        !isAddMode && <Text style={styles.emptyText}>Belum ada olahraga yang dicatat.</Text>
      )}

      {/* MODAL POP-UP EDIT AKTIVITAS (KALORI OTOMATIS) */}
      <Modal visible={isEditModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>🛠️ Edit Aktivitas</Text>
            
            <Text style={styles.inputLabel}>Jenis Aktivitas</Text>
            <TouchableOpacity style={styles.dropdownTrigger} onPress={() => setShowEditDropdown(!showEditDropdown)}>
              <Text style={styles.dropdownTriggerText}>{ACTIVITY_MET_LIST.find(a => a.value === editActivity)?.label || editActivity}</Text>
              <Text style={styles.dropdownArrow}>▼</Text>
            </TouchableOpacity>

            {showEditDropdown && (
              <View style={styles.dropdownContainer}>
                {ACTIVITY_MET_LIST.map((act) => (
                  <TouchableOpacity key={act.value} style={styles.dropdownItem} onPress={() => { setEditActivity(act.value); setShowEditDropdown(false); }}>
                    <Text style={styles.dropdownItemText}>{act.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Text style={styles.inputLabel}>Durasi Latihan (Menit)</Text>
            <TextInput style={styles.textInput} value={editDuration} onChangeText={setEditDuration} keyboardType="numeric" placeholder="Contoh: 30" />

            {/* LIVE PREVIEW KALORI OTOMATIS SAAT EDIT */}
            <View style={[styles.autoCalorieContainer, { marginTop: 16 }]}>
              <Text style={styles.autoCalorieLabel}>🔥 Estimasi Baru (Otomatis):</Text>
              <Text style={styles.autoCalorieValue}>{calculatedEditCalories} kcal</Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelModalButton} onPress={() => setIsEditModalVisible(false)}>
                <Text style={styles.cancelModalButtonText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveModalButton} onPress={handleSaveEditedWorkout}>
                <Text style={styles.saveModalButtonText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFBFC' },
  scrollContent: { padding: 24, paddingBottom: 120 },
  topBarRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  tabSelectorContainer: { flexDirection: 'row', backgroundColor: '#F4F5F7', padding: 4, borderRadius: 12 },
  tabButton: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 10 },
  activeTabButton: { backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  tabButtonText: { fontSize: 14, fontWeight: '600', color: '#7A869A' },
  activeTabButtonText: { color: '#0052FF' },
  logoutButton: { backgroundColor: '#FFEBEB', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  logoutText: { color: '#FF5630', fontSize: 13, fontWeight: '700' },
  welcomeBanner: { marginBottom: 20 },
  welcomeText: { fontSize: 24, fontWeight: '800', color: '#172B4D' },
  bannerText: { fontSize: 14, color: '#7A869A', marginTop: 4 },
  summaryCard: { backgroundColor: '#0052FF', borderRadius: 20, padding: 24, marginBottom: 16 },
  summaryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryTitle: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#36B37E', marginRight: 6 },
  liveText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  caloriesNumber: { color: '#FFFFFF', fontSize: 48, fontWeight: '800', marginVertical: 12 },
  unitText: { fontSize: 20, fontWeight: '500' },
  waterCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EDF2', borderRadius: 16, padding: 16, marginBottom: 16 },
  waterHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  waterTitle: { fontSize: 12, fontWeight: '700', color: '#7A869A', letterSpacing: 0.5 },
  waterProgress: { fontSize: 14, fontWeight: '700', color: '#0052FF' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  miniCard: { flex: 0.48, flexDirection: 'row', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EDF2', borderRadius: 16, padding: 16, alignItems: 'center' },
  miniCardEmoji: { fontSize: 24, marginRight: 12 },
  miniCardLabel: { fontSize: 12, color: '#7A869A', fontWeight: '500' },
  miniCardValue: { fontSize: 18, fontWeight: '700', color: '#172B4D', marginTop: 2 },
  miniUnit: { fontSize: 12, fontWeight: '500', color: '#7A869A' },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#172B4D' },
  toggleAddButton: { backgroundColor: '#0052FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  toggleAddButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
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
  autoCalorieValue: { fontSize: 22, fontWeight: '800', color: '#FFAB00', marginVertical: 2 },
  weightHint: { fontSize: 11, color: '#7A869A', fontStyle: 'italic' },
  submitWorkoutButton: { backgroundColor: '#36B37E', padding: 14, borderRadius: 10, alignItems: 'center' },
  submitWorkoutButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  workoutItem: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#E8EDF2', marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  workoutDetailsContainer: { flex: 1 },
  workoutActivity: { fontSize: 16, fontWeight: '700', color: '#172B4D' },
  workoutDetail: { fontSize: 14, color: '#7A869A', marginTop: 4 },
  emptyText: { color: '#7A869A', fontStyle: 'italic', textAlign: 'center', marginTop: 10 },
  actionContainer: { flexDirection: 'row', gap: 8, marginLeft: 12 },
  editButton: { backgroundColor: '#EAEFFF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  deleteButton: { backgroundColor: '#FFEBEB', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  actionButtonText: { fontSize: 12, fontWeight: '600', color: '#172B4D' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.4)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#FFFFFF', width: '85%', maxWidth: 420, borderRadius: 20, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#172B4D', marginBottom: 12 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 24 },
  cancelModalButton: { padding: 10 },
  cancelModalButtonText: { color: '#7A869A', fontWeight: '600', fontSize: 14 },
  saveModalButton: { backgroundColor: '#0052FF', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10 },
  saveModalButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 }
});