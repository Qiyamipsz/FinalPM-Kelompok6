import React, { useState, useContext } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { AppContext } from '../context/AppContext';

export default function LoginScreen() {
  const { loginUser } = useContext(AppContext) as any;
  const [username, setUsername] = useState('');
  const [weight, setWeight] = useState('');

  const handleLogin = async () => {
    if (!username.trim() || !weight.trim()) {
      Alert.alert('Data Belum Lengkap', 'Silakan isi nama dan berat badan Anda terlebih dahulu!');
      return;
    }

    const weightNum = parseInt(weight);
    if (isNaN(weightNum) || weightNum <= 0) {
      Alert.alert('Data Tidak Valid', 'Berat badan harus berupa angka yang valid!');
      return;
    }

    // Memanggil fungsi login lokal dari AppContext
    const success = await loginUser(username.trim(), weightNum);
    if (!success) {
      Alert.alert('Error', 'Gagal memproses pendaftaran lokal.');
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.mainContainer}
    >
      <View style={styles.cardContainer}>
        {/* LOGO SIMBOLIS */}
        <View style={styles.logoWrapper}>
          <Text style={styles.logoIcon}>⚡</Text>
        </View>

        <Text style={styles.title}>Selamat Datang!</Text>
        <Text style={styles.subtitle}>Isi profil lokal singkatmu untuk mulai menghitung kalori latihan secara presisi.</Text>

        {/* INPUT USERNAME */}
        <Text style={styles.label}>Nama Panggilan</Text>
        <TextInput
          style={styles.input}
          placeholder="Contoh: Budi"
          placeholderTextColor="#97A0AF"
          value={username}
          onChangeText={setUsername}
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
        />
        <Text style={styles.hintText}>*Berat badan digunakan untuk akurasi rumus pembakaran energi (MET).</Text>

        {/* TOMBOL MASUK */}
        <TouchableOpacity style={styles.buttonContainer} onPress={handleLogin}>
          <Text style={styles.buttonText}>Masuk ke Dashboard</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#FAFBFC',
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
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 2,
  },
  logoWrapper: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#EBF3FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  logoIcon: {
    fontSize: 26,
  },
  title: {
    fontSize: 24,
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
    marginBottom: 20,
  },
  buttonContainer: {
    backgroundColor: '#0052FF',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});