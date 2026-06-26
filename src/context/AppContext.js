import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [dailyHistory, setDailyHistory] = useState({});
  const [targetWater, setTargetWater] = useState(2000);
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // ─── Helper: Tanggal Lokal (YYYY-MM-DD) ──────────────────────────────────
  const getTodayString = () => {
    const date = new Date();
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60 * 1000);
    return localDate.toISOString().split('T')[0];
  };

  const getYesterdayString = () => {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60 * 1000);
    return localDate.toISOString().split('T')[0];
  };

  // ─── Load Data dari AsyncStorage saat App Dibuka ─────────────────────────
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
        console.error('Gagal memuat data:', e);
      } finally {
        setIsAuthLoading(false);
      }
    };
    loadSavedData();
  }, []);

  // ─── Derived State: Data Hari Ini ─────────────────────────────────────────
  const todayKey = getTodayString();
  const todayData = dailyHistory[todayKey] || { water: 0, workouts: [] };
  const waterIntake = todayData.water;
  const workouts = todayData.workouts;

  // ─── Derived State: Data Kemarin ──────────────────────────────────────────
  const yesterdayKey = getYesterdayString();
  const yesterdayData = dailyHistory[yesterdayKey] || { water: 0, workouts: [] };
  const historyWater = yesterdayData.water;
  const yesterdayWorkouts = yesterdayData.workouts;

  // ─── Kalkulasi BMI ────────────────────────────────────────────────────────
  const getBMI = () => {
    if (!user || !user.weight || !user.height) return null;
    const heightM = user.height / 100;
    const bmi = user.weight / (heightM * heightM);
    return parseFloat(bmi.toFixed(1));
  };

  const getBMICategory = () => {
    const bmi = getBMI();
    if (bmi === null) return null;
    if (bmi < 18.5) return { label: 'Underweight', emoji: '⚠️', color: '#FFAB00' };
    if (bmi < 25.0) return { label: 'Normal', emoji: '✅', color: '#36B37E' };
    if (bmi < 30.0) return { label: 'Overweight', emoji: '⚠️', color: '#FF7A00' };
    return { label: 'Obesitas', emoji: '🔴', color: '#FF5630' };
  };

  // ─── Streak Counter (Hari Berturut-turut Berolahraga) ────────────────────
  const getStreak = () => {
    let streak = 0;
    const today = new Date();
    for (let i = 1; i <= 30; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const offset = d.getTimezoneOffset();
      const localD = new Date(d.getTime() - offset * 60 * 1000);
      const key = localD.toISOString().split('T')[0];
      if (dailyHistory[key]?.workouts?.length > 0) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  // ─── Data 7 Hari Terakhir untuk Chart Hidrasi ────────────────────────────
  const getLast7DaysWater = () => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const offset = d.getTimezoneOffset();
      const localD = new Date(d.getTime() - offset * 60 * 1000);
      const key = localD.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('id-ID', { weekday: 'short' });
      return { day: dayName, water: dailyHistory[key]?.water || 0, key };
    });
  };

  // ─── Fungsi Auth ──────────────────────────────────────────────────────────
  const loginUser = async (username, weight, height) => {
    try {
      const profileData = {
        username,
        weight: parseInt(weight) || 60,
        height: parseInt(height) || 170,
      };
      setUser(profileData);
      await AsyncStorage.setItem('@user_profile', JSON.stringify(profileData));
      return true;
    } catch (e) {
      console.error('Gagal login:', e);
      return false;
    }
  };

  const logoutUser = async () => {
    try {
      setUser(null);
      await AsyncStorage.removeItem('@user_profile');
    } catch (e) {
      console.error('Gagal logout:', e);
    }
  };

  // ─── Fungsi Air Minum ─────────────────────────────────────────────────────
  const addWater = async (amount) => {
    try {
      const today = getTodayString();
      const currentTodayData = dailyHistory[today] || { water: 0, workouts: [] };
      const updatedHistory = {
        ...dailyHistory,
        [today]: { ...currentTodayData, water: currentTodayData.water + amount },
      };
      setDailyHistory(updatedHistory);
      await AsyncStorage.setItem('@daily_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.error('Gagal tambah air:', e);
    }
  };

  const updateTargetWater = async (newTarget) => {
    try {
      setTargetWater(newTarget);
      await AsyncStorage.setItem('@target_water', newTarget.toString());
    } catch (e) {
      console.error('Gagal update target:', e);
    }
  };

  const resetWater = async () => {
    try {
      const today = getTodayString();
      const currentTodayData = dailyHistory[today] || { water: 0, workouts: [] };
      const updatedHistory = {
        ...dailyHistory,
        [today]: { ...currentTodayData, water: 0 },
      };
      setDailyHistory(updatedHistory);
      await AsyncStorage.setItem('@daily_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.error('Gagal reset air:', e);
    }
  };

  // ─── Fungsi Workout (CRUD) ────────────────────────────────────────────────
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
        [today]: {
          ...currentTodayData,
          workouts: [newWorkoutItem, ...currentTodayData.workouts],
        },
      };
      setDailyHistory(updatedHistory);
      await AsyncStorage.setItem('@daily_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.error('Gagal tambah workout:', e);
    }
  };

  const editWorkout = async (id, updatedActivity, updatedDuration, updatedCalories) => {
    try {
      const today = getTodayString();
      const currentTodayData = dailyHistory[today] || { water: 0, workouts: [] };
      const updatedWorkouts = currentTodayData.workouts.map((item) =>
        item.id === id
          ? {
              ...item,
              activity: updatedActivity,
              duration: parseInt(updatedDuration),
              calories: parseInt(updatedCalories),
            }
          : item
      );
      const updatedHistory = {
        ...dailyHistory,
        [today]: { ...currentTodayData, workouts: updatedWorkouts },
      };
      setDailyHistory(updatedHistory);
      await AsyncStorage.setItem('@daily_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.error('Gagal edit workout:', e);
    }
  };

  const deleteWorkout = async (id) => {
    try {
      const today = getTodayString();
      const currentTodayData = dailyHistory[today] || { water: 0, workouts: [] };
      const filteredWorkouts = currentTodayData.workouts.filter((item) => item.id !== id);
      const updatedHistory = {
        ...dailyHistory,
        [today]: { ...currentTodayData, workouts: filteredWorkouts },
      };
      setDailyHistory(updatedHistory);
      await AsyncStorage.setItem('@daily_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.error('Gagal hapus workout:', e);
    }
  };

  return (
    <AppContext.Provider
      value={{
        // Auth
        user,
        isAuthLoading,
        loginUser,
        logoutUser,
        // Air Minum
        waterIntake,
        targetWater,
        historyWater,
        addWater,
        updateTargetWater,
        resetWater,
        // Workout
        workouts,
        yesterdayWorkouts,
        addWorkout,
        editWorkout,
        deleteWorkout,
        // Riwayat Lengkap
        dailyHistory,
        // Fungsi Utility
        getBMI,
        getBMICategory,
        getStreak,
        getLast7DaysWater,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};