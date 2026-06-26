import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useAppContext } from '../hooks/use-app-context';
import { PrimaryButton } from '../components/PrimaryButton';

export default function LoginScreen() {
  const { loginUser } = useAppContext();
  const [username, setUsername] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    // Validasi input
    if (!username.trim() || !weight.trim() || !height.trim()) {
      Alert.alert('Data Belum Lengkap', 'Silakan isi nama, berat badan, dan tinggi badan terlebih dahulu!');
      return;
    }

    const weightNum = parseInt(weight);
    if (isNaN(weightNum) || weightNum <= 0 || weightNum > 300) {
      Alert.alert('Data Tidak Valid', 'Berat badan harus berupa angka yang valid (1–300 kg)!');
      return;
    }

    const heightNum = parseInt(height);
    if (isNaN(heightNum) || heightNum <= 0 || heightNum > 250) {
      Alert.alert('Data Tidak Valid', 'Tinggi badan harus berupa angka yang valid (1–250 cm)!');
      return;
    }

    setIsLoading(true);
    const success = await loginUser(username.trim(), weight, height);
    setIsLoading(false);

    if (!success) {
      Alert.alert('Error', 'Gagal memproses pendaftaran. Silakan coba lagi.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.mainContainer}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.cardContainer}>
          {/* LOGO */}
          <View style={styles.logoWrapper}>
            <Text style={styles.logoIcon}>⚡</Text>
          </View>

          <Text style={styles.title}>Selamat Datang!</Text>
          <Text style={styles.subtitle}>
            Isi profil singkatmu untuk mulai menghitung kalori latihan, BMI, dan target hidrasi secara presisi.
          </Text>

          {/* INPUT NAMA */}
          <Text style={styles.label}>Nama Panggilan</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: Budi"
            placeholderTextColor="#97A0AF"
            value={username}
            onChangeText={setUsername}
            returnKeyType="next"
          />

          {/* INPUT BERAT BADAN */}
          <Text style={styles.label}>Berat Badan (kg)</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: 65"
            placeholderTextColor="#97A0AF"
            keyboardType="numeric"
            value={weight}
            onChangeText={setWeight}
            returnKeyType="next"
          />

          {/* INPUT TINGGI BADAN (BARU) */}
          <Text style={styles.label}>Tinggi Badan (cm)</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: 170"
            placeholderTextColor="#97A0AF"
            keyboardType="numeric"
            value={height}
            onChangeText={setHeight}
            returnKeyType="done"
            onSubmitEditing={handleLogin}
          />

          <Text style={styles.hintText}>
            *Berat &amp; tinggi badan digunakan untuk kalkulasi kalori (MET) dan Indeks Massa Tubuh (BMI).
          </Text>

          {/* BMI PREVIEW (Muncul jika data terisi) */}
          {weight && height && !isNaN(parseInt(weight)) && !isNaN(parseInt(height)) && parseInt(height) > 0 && (
            <View style={styles.bmiPreview}>
              <Text style={styles.bmiPreviewLabel}>Preview BMI kamu:</Text>
              <Text style={styles.bmiPreviewValue}>
                {(parseInt(weight) / Math.pow(parseInt(height) / 100, 2)).toFixed(1)}
              </Text>
            </View>
          )}

          {/* TOMBOL MASUK */}
          <PrimaryButton
            label="Masuk ke Dashboard →"
            onPress={handleLogin}
            isLoading={isLoading}
            style={styles.button}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#FAFBFC',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E8EDF2',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  logoWrapper: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#EBF3FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  logoIcon: {
    fontSize: 28,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#172B4D',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#7A869A',
    lineHeight: 20,
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#3A4047',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#FAFBFC',
    borderWidth: 1,
    borderColor: '#E8EDF2',
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 50,
    fontSize: 16,
    color: '#172B4D',
    marginBottom: 4,
  },
  hintText: {
    fontSize: 12,
    color: '#97A0AF',
    fontStyle: 'italic',
    marginTop: 4,
    marginBottom: 16,
  },
  bmiPreview: {
    backgroundColor: '#EBF3FF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bmiPreviewLabel: {
    fontSize: 13,
    color: '#0052FF',
    fontWeight: '600',
  },
  bmiPreviewValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0052FF',
  },
  button: {
    marginTop: 4,
  },
});