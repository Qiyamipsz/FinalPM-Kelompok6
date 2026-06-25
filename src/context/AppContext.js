import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [dailyHistory, setDailyHistory] = useState({});
  const [targetWater, setTargetWater] = useState(2000);
  
  // STATE BARU: Untuk menyimpan data profil pengguna yang login
  // Strukturnya: { username: 'Nama', weight: 65 } atau null jika belum login
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // Fungsi pembantu untuk mendapatkan string tanggal lokal (YYYY-MM-DD)
  const getTodayString = () => {
    const date = new Date();
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - (offset * 60 * 1000));
    return localDate.toISOString().split('T')[0];
  };

  // 1. Muat semua data (termasuk data Auth User) dari memori lokal HP saat aplikasi dibuka
  useEffect(() => {
    const loadSavedData = async () => {
      try {
        const savedHistory = await AsyncStorage.getItem('@daily_history');
        const savedTarget = await AsyncStorage.getItem('@target_water');
        const savedUser = await AsyncStorage.getItem('@user_profile');

        if (savedHistory) setDailyHistory(JSON.parse(savedHistory));
        if (savedTarget) setTargetWater(parseInt(savedTarget));
        if (savedUser) setUser(JSON.parse(savedUser));
      } catch (e) {
        console.log("Gagal memuat data:", e);
      } finally {
        setIsAuthLoading(false); // Selesai memeriksa status login
      }
    };
    loadSavedData();
  }, []);

  const todayKey = getTodayString();
  const todayData = dailyHistory[todayKey] || { water: 0, workouts: [] };
  
  const waterIntake = todayData.water;
  const workouts = todayData.workouts;

  // FUNGSI BARU 1: Untuk memproses Login / Register Simulasi
  const loginUser = async (username, weight) => {
    try {
      const profileData = { username, weight: parseInt(weight) || 60 };
      setUser(profileData);
      await AsyncStorage.setItem('@user_profile', JSON.stringify(profileData));
      return true;
    } catch (e) {
      console.log("Gagal login:", e);
      return false;
    }
  };

  // FUNGSI BARU 2: Untuk proses Logout (Hapus sesi login)
  const logoutUser = async () => {
    try {
      setUser(null);
      await AsyncStorage.removeItem('@user_profile');
    } catch (e) {
      console.log("Gagal logout:", e);
    }
  };

  // Fungsi menambah konsumsi air minum
  const addWater = async (amount) => {
    try {
      const today = getTodayString();
      const currentTodayData = dailyHistory[today] || { water: 0, workouts: [] };
      
      const updatedHistory = {
        ...dailyHistory,
        [today]: { ...currentTodayData, water: currentTodayData.water + amount }
      };

      setDailyHistory(updatedHistory);
      await AsyncStorage.setItem('@daily_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.log(e);
    }
  };

  // Fungsi mengubah target air harian
  const updateTargetWater = async (newTarget) => {
    try {
      setTargetWater(newTarget);
      await AsyncStorage.setItem('@target_water', newTarget.toString());
    } catch (e) {
      console.log(e);
    }
  };

  // Fungsi mereset air minum hari ini
  const resetWater = async () => {
    try {
      const today = getTodayString();
      const currentTodayData = dailyHistory[today] || { water: 0, workouts: [] };

      const updatedHistory = {
        ...dailyHistory,
        [today]: { ...currentTodayData, water: 0 }
      };

      setDailyHistory(updatedHistory);
      await AsyncStorage.setItem('@daily_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.log(e);
    }
  };

  // Fungsi menambah aktivitas olahraga
  const addWorkout = async (activity, duration, calories) => {
    try {
      const today = getTodayString();
      const currentTodayData = dailyHistory[today] || { water: 0, workouts: [] };

      const newWorkoutItem = {
        id: Date.now().toString(),
        activity,
        duration,
        calories,
      };

      const updatedHistory = {
        ...dailyHistory,
        [today]: { ...currentTodayData, workouts: [newWorkoutItem, ...currentTodayData.workouts] }
      };

      setDailyHistory(updatedHistory);
      await AsyncStorage.setItem('@daily_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.log(e);
    }
  };

  // Fungsi mengedit aktivitas olahraga
  const editWorkout = async (id, updatedActivity, updatedDuration, updatedCalories) => {
    try {
      const today = getTodayString();
      const currentTodayData = dailyHistory[today] || { water: 0, workouts: [] };
      
      const updatedWorkouts = currentTodayData.workouts.map((item) => 
        item.id === id 
          ? { ...item, activity: updatedActivity, duration: parseInt(updatedDuration), calories: parseInt(updatedCalories) }
          : item
      );

      const updatedHistory = {
        ...dailyHistory,
        [today]: { ...currentTodayData, workouts: updatedWorkouts }
      };

      setDailyHistory(updatedHistory);
      await AsyncStorage.setItem('@daily_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.log(e);
    }
  };

  // Fungsi menghapus aktivitas olahraga
  const deleteWorkout = async (id) => {
    try {
      const today = getTodayString();
      const currentTodayData = dailyHistory[today] || { water: 0, workouts: [] };
      const filteredWorkouts = currentTodayData.workouts.filter((item) => item.id !== id);

      const updatedHistory = {
        ...dailyHistory,
        [today]: { ...currentTodayData, workouts: filteredWorkouts }
      };

      setDailyHistory(updatedHistory);
      await AsyncStorage.setItem('@daily_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <AppContext.Provider value={{ 
      user,               // Kita oper data user login global
      isAuthLoading,      // Status loading pengecekan akun
      waterIntake, 
      targetWater, 
      workouts, 
      dailyHistory,
      loginUser,          // Fungsi pemicu login
      logoutUser,         // Fungsi pemicu logout
      addWater, 
      updateTargetWater, 
      resetWater,
      addWorkout,
      editWorkout,        // Fungsi pemicu edit
      deleteWorkout
    }}>
      {children}
    </AppContext.Provider>
  );
};