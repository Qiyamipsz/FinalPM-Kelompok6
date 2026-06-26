import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppContext } from '../../hooks/use-app-context';
import { PrimaryButton } from '../../components/PrimaryButton';

// Tombol cepat tambah air dalam ml
const QUICK_ADD_OPTIONS = [150, 250, 350, 500];

export default function HydrationScreen() {
  const {
    waterIntake,
    targetWater,
    historyWater,
    addWater,
    updateTargetWater,
    resetWater,
    getLast7DaysWater,
  } = useAppContext();

  const [customAmount, setCustomAmount] = useState('');
  const [inputTarget, setInputTarget] = useState('');
  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Persentase progress bar
  const waterProgress = Math.min(waterIntake / (targetWater || 2000), 1);

  // Data 7 hari terakhir untuk chart
  const weeklyData = getLast7DaysWater();
  const maxWeeklyWater = Math.max(...weeklyData.map((d) => d.water), 1);

  // ─── Handler Tambah Air Kustom ────────────────────────────────────────────
  const handleAddCustomWater = async () => {
    const amount = parseInt(customAmount);
    if (!customAmount || isNaN(amount) || amount <= 0) {
      Alert.alert('Input Tidak Valid', 'Masukkan jumlah air dalam ml yang benar.');
      return;
    }
    setIsSaving(true);
    await addWater(amount);
    setIsSaving(false);
    setCustomAmount('');
  };

  // ─── Handler Tombol Cepat ─────────────────────────────────────────────────
  const handleQuickAdd = async (ml: number) => {
    await addWater(ml);
  };

  // ─── Handler Simpan Target ────────────────────────────────────────────────
  const handleSaveTarget = async () => {
    const newTarget = parseInt(inputTarget);
    if (!inputTarget || isNaN(newTarget) || newTarget <= 0) {
      Alert.alert('Input Tidak Valid', 'Masukkan angka target yang valid (misal: 2500).');
      return;
    }
    await updateTargetWater(newTarget);
    setIsEditingTarget(false);
    setInputTarget('');
    Alert.alert('✅ Berhasil', `Target air harian diubah menjadi ${newTarget} ml!`);
  };

  // ─── Handler Reset ────────────────────────────────────────────────────────
  const handleReset = () => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Yakin ingin mereset data air hari ini?');
      if (confirmed) resetWater();
    } else {
      Alert.alert(
        'Reset Data',
        'Yakin ingin mereset konsumsi air hari ini ke 0 ml?',
        [
          { text: 'Batal', style: 'cancel' },
          { text: 'Reset', style: 'destructive', onPress: resetWater },
        ]
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* 1. KARTU MONITOR UTAMA */}
        <View style={styles.waterDisplayCard}>
          <Text style={styles.cardTitle}>PENCATAT HIDRASI HARIAN</Text>
          <Text style={styles.waterAmount}>
            {waterIntake}{' '}
            <Text style={styles.unitText}>/ {targetWater || 2000} ml</Text>
          </Text>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${waterProgress * 100}%` }]} />
          </View>

          <View style={styles.progressInfoRow}>
            <Text style={styles.percentText}>{Math.round(waterProgress * 100)}% Terpenuhi</Text>
            <Text style={styles.remainingText}>
              {waterIntake >= (targetWater || 2000)
                ? '🎉 Target Tercapai!'
                : `${(targetWater || 2000) - waterIntake} ml tersisa`}
            </Text>
          </View>
        </View>

        {/* 2. CATATAN KEMARIN */}
        {historyWater > 0 && (
          <View style={styles.historyCardRow}>
            <Text style={styles.historyTitleText}>📊 CATATAN KEMARIN</Text>
            <Text style={styles.historyBodyText}>
              Kamu berhasil meminum{' '}
              <Text style={styles.historyHighlightText}>{historyWater} ml</Text> air.{' '}
              {historyWater >= (targetWater || 2000) ? '🏆 Target tercapai!' : 'Tingkatkan lagi ya!'}
            </Text>
          </View>
        )}

        {/* 3. TOMBOL CEPAT TAMBAH AIR */}
        <Text style={styles.sectionTitle}>Tambah Cepat</Text>
        <View style={styles.quickAddRow}>
          {QUICK_ADD_OPTIONS.map((ml) => (
            <TouchableOpacity
              key={ml}
              style={styles.quickAddButton}
              onPress={() => handleQuickAdd(ml)}
            >
              <Text style={styles.quickAddEmoji}>💧</Text>
              <Text style={styles.quickAddText}>{ml} ml</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 4. INPUT KUSTOM */}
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
          <TouchableOpacity
            style={[styles.addWaterButton, isSaving && { opacity: 0.6 }]}
            onPress={handleAddCustomWater}
            disabled={isSaving}
          >
            <Text style={styles.addWaterButtonText}>Tambah</Text>
          </TouchableOpacity>
        </View>

        {/* 5. GRAFIK 7 HARI TERAKHIR */}
        <Text style={styles.sectionTitle}>📈 Riwayat 7 Hari Terakhir</Text>
        <View style={styles.weeklyChartCard}>
          {weeklyData.map((item, index) => {
            const barHeight = Math.max((item.water / maxWeeklyWater) * 80, item.water > 0 ? 6 : 0);
            const isToday = index === 6;
            return (
              <View key={item.key} style={styles.barColumn}>
                <Text style={styles.barValue}>
                  {item.water > 0 ? `${Math.round(item.water / 100) / 10}L` : ''}
                </Text>
                <View style={styles.barWrapper}>
                  <View
                    style={[
                      styles.weeklyBar,
                      { height: barHeight, backgroundColor: isToday ? '#0052FF' : '#B3D4FF' },
                    ]}
                  />
                </View>
                <Text style={[styles.barDayLabel, isToday && styles.barDayLabelActive]}>
                  {item.day}
                </Text>
              </View>
            );
          })}
        </View>

        {/* 6. ATUR TARGET */}
        <Text style={styles.sectionTitle}>Atur Target Harian</Text>
        <View style={styles.inputCardRow}>
          {isEditingTarget ? (
            <>
              <TextInput
                style={styles.customTextInput}
                placeholder="Target baru (ml)"
                placeholderTextColor="#A0AAB5"
                keyboardType="numeric"
                value={inputTarget}
                onChangeText={setInputTarget}
                autoFocus
              />
              <TouchableOpacity style={styles.addWaterButton} onPress={handleSaveTarget}>
                <Text style={styles.addWaterButtonText}>Simpan</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.targetStatusRow}>
              <Text style={styles.targetStatusText}>
                Target saat ini:{' '}
                <Text style={{ fontWeight: '700', color: '#172B4D' }}>{targetWater || 2000} ml</Text>
              </Text>
              <TouchableOpacity style={styles.editTargetButton} onPress={() => setIsEditingTarget(true)}>
                <Text style={styles.editTargetButtonText}>✏️ Ubah</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* 7. RESET */}
        <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
          <Text style={styles.resetButtonText}>🔄 Reset Data Hari Ini</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFBFC',
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 110,
  },

  // Monitor Card
  waterDisplayCard: {
    backgroundColor: '#EBF3FF',
    width: '100%',
    padding: 26,
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#D0E2FF',
    shadowColor: '#0052FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  cardTitle: {
    color: '#0052FF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  waterAmount: {
    color: '#172B4D',
    fontSize: 38,
    fontWeight: '800',
  },
  unitText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#5E6C84',
  },
  progressTrack: {
    height: 10,
    backgroundColor: 'rgba(0,82,255,0.1)',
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

  // History Card
  historyCardRow: {
    backgroundColor: '#F4F5F7',
    width: '100%',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8EDF2',
    marginBottom: 20,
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
  },

  // Section Titles
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
    color: '#172B4D',
    letterSpacing: -0.2,
  },

  // Quick Add
  quickAddRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 8,
  },
  quickAddButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D0E2FF',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    shadowColor: '#0052FF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  quickAddEmoji: {
    fontSize: 18,
    marginBottom: 4,
  },
  quickAddText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0052FF',
  },

  // Custom Input Row
  inputCardRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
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
  mlLabelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7A869A',
    marginRight: 12,
  },
  addWaterButton: {
    backgroundColor: '#0052FF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 14,
  },
  addWaterButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  // Weekly Bar Chart
  weeklyChartCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8EDF2',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
  },
  barValue: {
    fontSize: 9,
    color: '#7A869A',
    fontWeight: '600',
    marginBottom: 4,
    height: 14,
  },
  barWrapper: {
    width: '100%',
    height: 80,
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 6,
  },
  weeklyBar: {
    width: '60%',
    borderRadius: 4,
    minHeight: 2,
  },
  barDayLabel: {
    fontSize: 10,
    color: '#97A0AF',
    fontWeight: '600',
  },
  barDayLabelActive: {
    color: '#0052FF',
    fontWeight: '800',
  },

  // Target
  targetStatusRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  targetStatusText: {
    fontSize: 14,
    color: '#5E6C84',
    fontWeight: '500',
  },
  editTargetButton: {
    backgroundColor: '#EBF3FF',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  editTargetButtonText: {
    color: '#0052FF',
    fontSize: 13,
    fontWeight: '700',
  },

  // Reset
  resetButton: {
    marginTop: 4,
    paddingVertical: 10,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#FF5630',
    fontWeight: '600',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});