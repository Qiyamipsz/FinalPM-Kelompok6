import React, { useContext, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native';
import { AppContext } from '../../context/AppContext';

export default function HydrationScreen() {
  // Mengambil data global dari AppContext yang sudah mendukung penyimpanan otomatis (AsyncStorage)
 // Tambahkan kata kunci "as any" di ujung useContext
  const { 
    waterIntake, 
    targetWater, 
    historyWater, 
    addWater, 
    updateTargetWater, 
    resetWater 
  } = useContext(AppContext) as any;

  const [customAmount, setCustomAmount] = useState('');
  const [inputTarget, setInputTarget] = useState('');
  const [isEditingTarget, setIsEditingTarget] = useState(false);

  // Menghitung persentase bar progres
  const waterProgress = Math.min(waterIntake / (targetWater || 2000), 1);

  // Fungsi untuk memproses penambahan air minum kustom
  const handleAddCustomWater = () => {
    const amount = parseInt(customAmount);
    if (!customAmount || isNaN(amount) || amount <= 0) {
      Alert.alert('Input Tidak Valid', 'Silakan masukkan jumlah air dalam angka (ml) yang benar.');
      return;
    }
    addWater(amount);
    setCustomAmount(''); // Bersihkan kolom input setelah berhasil
  };

  // Fungsi untuk menyimpan target harian baru
  const handleSaveTarget = () => {
    const newTarget = parseInt(inputTarget);
    if (!inputTarget || isNaN(newTarget) || newTarget <= 0) {
      Alert.alert('Input Tidak Valid', 'Silakan masukkan angka target yang valid (misal: 2500).');
      return;
    }
    updateTargetWater(newTarget); // Menyimpan permanen ke context & AsyncStorage
    setIsEditingTarget(false);
    setInputTarget('');
    Alert.alert('Berhasil', `Target air harianmu diubah menjadi ${newTarget} ml!`);
  };

  return (
    <View style={styles.mainContainer}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* KARTU MONITOR UTAMA PROGRES HARI INI */}
        <View style={styles.waterDisplayCard}>
          <Text style={styles.cardTitle}>PENCATAT HIDRASI</Text>
          <Text style={styles.waterAmount}>
            {waterIntake} <Text style={styles.unitText}>/ {targetWater || 2000} ml</Text>
          </Text>
          
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${waterProgress * 100}%` }]} />
          </View>

          <View style={styles.progressInfoRow}>
            <Text style={styles.percentText}>{Math.round(waterProgress * 100)}% Terpenuhi</Text>
            <Text style={styles.remainingText}>
              {waterIntake >= targetWater ? '🎉 Hidrasi Bagus!' : `${targetWater - waterIntake} ml tersisa`}
            </Text>
          </View>
        </View>

        {/* KARTU PROGRESS RIWAYAT HARI KEMARIN (Hanya muncul jika ada data hari kemarin) */}
        {historyWater > 0 && (
          <View style={styles.historyCardRow}>
            <View style={{ paddingHorizontal: 4 }}>
              <Text style={styles.historyTitleText}>📊 CATATAN KEMARIN</Text>
              <Text style={styles.historyBodyText}>
                Kamu berhasil meminum <Text style={styles.historyHighlightText}>{historyWater} ml</Text> air. Keep it up!
              </Text>
            </View>
          </View>
        )}

        {/* FITUR: ATUR TARGET AIR HARIAN */}
        <Text style={styles.sectionTitle}>Atur Target Harian</Text>
        <View style={styles.inputCardRow}>
          {isEditingTarget ? (
            <>
              <TextInput
                style={styles.customTextInput}
                placeholder="Masukkan target baru (ml)"
                placeholderTextColor="#A0AAB5"
                keyboardType="numeric"
                value={inputTarget}
                onChangeText={setInputTarget}
                autoFocus
              />
              <TouchableOpacity style={styles.submitWaterButton} onPress={handleSaveTarget}>
                <Text style={styles.submitButtonText}>Simpan</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.targetStatusRow}>
              <Text style={styles.targetStatusText}>
                Target saat ini: <Text style={{ fontWeight: '700', color: '#172B4D' }}>{targetWater || 2000} ml</Text>
              </Text>
              <TouchableOpacity style={styles.editTargetButton} onPress={() => setIsEditingTarget(true)}>
                <Text style={styles.editTargetButtonText}>Ubah</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* FITUR: INPUT TAMBAH MINUM AIR */}
        <Text style={styles.sectionTitle}>Tambah Asupan Air</Text>
        <View style={styles.inputCardRow}>
          <TextInput
            style={styles.customTextInput}
            placeholder="Contoh: 350"
            placeholderTextColor="#A0AAB5"
            keyboardType="numeric"
            value={customAmount}
            onChangeText={setCustomAmount}
          />
          <Text style={styles.mlLabelText}>ml</Text>
          
          <TouchableOpacity style={[styles.submitWaterButton, { backgroundColor: '#0052FF' }]} onPress={handleAddCustomWater}>
            <Text style={styles.submitButtonText}>Tambah</Text>
          </TouchableOpacity>
        </View>

        {/* TOMBOL RESET DATA */}
        <TouchableOpacity style={styles.resetButton} onPress={resetWater}>
          <Text style={styles.resetButtonText}>Reset Data Hari Ini</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { 
    flex: 1, 
    backgroundColor: '#FAFBFC', 
  },
  scrollContent: {
    padding: 24,
    alignItems: 'center',
    paddingBottom: 110,
  },
  waterDisplayCard: { 
    backgroundColor: '#EBF3FF', 
    width: '100%',
    padding: 26, 
    borderRadius: 24, 
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#D0E2FF',
    shadowColor: '#0052FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: { 
    color: '#0052FF', 
    fontSize: 12, 
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  waterAmount: { 
    color: '#172B4D', 
    fontSize: 36, 
    fontWeight: 'bold', 
  },
  unitText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#5E6C84',
  },
  progressTrack: {
    height: 10,
    backgroundColor: 'rgba(0, 82, 255, 0.1)',
    borderRadius: 6,
    marginTop: 20,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#0052FF', 
    borderRadius: 6,
  },
  progressInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  percentText: {
    color: '#0052FF',
    fontSize: 13,
    fontWeight: '700',
  },
  remainingText: {
    color: '#5E6C84',
    fontSize: 13,
    fontWeight: '500',
  },
  sectionTitle: { 
    fontSize: 16, 
    fontWeight: '800', 
    marginBottom: 12, 
    color: '#172B4D',
    alignSelf: 'flex-start',
    letterSpacing: -0.2,
  },
  inputCardRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    width: '100%',
    padding: 12,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8EDF2',
    marginBottom: 24,
    shadowColor: '#A0AAB5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  customTextInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#172B4D',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  targetStatusRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  targetStatusText: {
    fontSize: 15,
    color: '#5E6C84',
    fontWeight: '500',
  },
  editTargetButton: {
    backgroundColor: '#F4F5F7',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  editTargetButtonText: {
    color: '#0052FF',
    fontSize: 13,
    fontWeight: '700',
  },
  mlLabelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7A869A',
    marginRight: 16,
  },
  submitWaterButton: {
    backgroundColor: '#0052FF',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 14,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  resetButton: { 
    marginTop: 4,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  resetButtonText: { 
    color: '#FF5630', 
    fontWeight: '600',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  /* STYLING RIWAYAT HARI KEMARIN */
  historyCardRow: {
    backgroundColor: '#F4F5F7',
    width: '100%',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E8EDF2',
    marginBottom: 24,
  },
  historyTitleText: {
    color: '#7A869A',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 4,
  },
  historyBodyText: {
    color: '#5E6C84',
    fontSize: 14,
    fontWeight: '500',
  },
  historyHighlightText: {
    color: '#0052FF',
    fontWeight: '700',
  }
});