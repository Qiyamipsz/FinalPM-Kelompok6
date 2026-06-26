# 🏃‍♂️ FitLifeApp (FinalPM-Kelompok6)

FitLifeApp adalah aplikasi React Native modern berbasis **Expo Router** untuk mencatat, memantau, dan menganalisis aktivitas olahraga serta hidrasi harian pengguna. Aplikasi ini dirancang khusus untuk memenuhi tugas Final Project Mata Kuliah Pemrograman Mobile (Kelompok 6).

## ✨ Fitur Unggulan

- **📝 Pencatatan Aktivitas (CRUD)**: Tambah, lihat, ubah, dan hapus riwayat olahraga harian dengan estimasi pembakaran kalori otomatis menggunakan rumus ilmiah MET.
- **💧 Manajemen Hidrasi**: Pantau asupan air minum harian dengan fitur target kustom, grafik historis 7 hari terakhir, dan opsi tombol cepat (*quick-add*).
- **📊 Visualisasi Data Interaktif**: Grafik batang multi-warna untuk distribusi kalori per aktivitas, serta ringkasan total energi yang terbakar.
- **⚡ Streak Counter & BMI Calculator**: Fitur gamifikasi penghitung *streak* harian dan kalkulator otomatis Indeks Massa Tubuh (BMI) berdasarkan tinggi dan berat badan pengguna.
- **🔒 Auth Guard & State Persistence**: Sistem navigasi terlindungi (*protected routing*) dan penyimpanan state persisten (berjalan secara offline menggunakan `AsyncStorage`).

## 🛠️ Tech Stack & Arsitektur

Proyek ini dibangun mengikuti praktik industri terbaik:
- **Framework**: [Expo](https://expo.dev/) (~54.0.0) + React Native (0.81.5)
- **Routing**: Expo Router v6 (File-based routing)
- **State Management**: React Context API (`useAppContext` custom hook)
- **Local Storage**: `@react-native-async-storage/async-storage` (2.2.0)
- **UI/UX**: Custom UI Components, SafeAreaView, Responsive Layouts
- **Language**: TypeScript & JavaScript

## 🚀 Cara Menjalankan Proyek

1. **Clone repository ini:**
   ```bash
   git clone https://github.com/Qiyamipsz/FinalPM-Kelompok6.git
   ```

2. **Masuk ke direktori proyek:**
   ```bash
   cd FinalPM-Kelompok6
   ```

3. **Install dependensi:**
   ```bash
   npm install
   ```

4. **Jalankan aplikasi (Development Server):**
   ```bash
   npx expo start
   ```

5. **Pilih platform:** 
   Tekan `a` untuk Android, `i` untuk iOS, atau scan QR Code menggunakan aplikasi **Expo Go** di HP kamu.

## 👥 Kontributor (Kelompok 6)
- **Anggota 1** - [NIM] - [Peran]
- **Anggota 2** - [NIM] - [Peran]
- *(Silakan disesuaikan dengan nama anggota aslinya)*

---

*Dibuat dengan ❤️ untuk Final Project Pemrograman Mobile.*
