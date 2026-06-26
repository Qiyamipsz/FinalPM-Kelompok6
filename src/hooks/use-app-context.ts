import { useContext } from 'react';
import { AppContext } from '../context/AppContext';

// ─── Type Definitions ─────────────────────────────────────────────────────────

export type WorkoutItem = {
  id: string;
  activity: string;
  duration: number;
  calories: number;
};

export type UserProfile = {
  username: string;
  weight: number;
  height: number;
};

export type BMICategory = {
  label: string;
  emoji: string;
  color: string;
};

export type DayWaterData = {
  day: string;
  water: number;
  key: string;
};

export type AppContextType = {
  // Auth
  user: UserProfile | null;
  isAuthLoading: boolean;
  loginUser: (username: string, weight: string, height: string) => Promise<boolean>;
  logoutUser: () => Promise<void>;

  // Air Minum
  waterIntake: number;
  targetWater: number;
  historyWater: number;
  addWater: (amount: number) => Promise<void>;
  updateTargetWater: (newTarget: number) => Promise<void>;
  resetWater: () => Promise<void>;

  // Workout
  workouts: WorkoutItem[];
  yesterdayWorkouts: WorkoutItem[];
  addWorkout: (activity: string, duration: number, calories: number) => Promise<void>;
  editWorkout: (
    id: string,
    activity: string,
    duration: string,
    calories: number
  ) => Promise<void>;
  deleteWorkout: (id: string) => Promise<void>;

  // Riwayat Lengkap
  dailyHistory: Record<string, { water: number; workouts: WorkoutItem[] }>;

  // Fungsi Utility
  getBMI: () => number | null;
  getBMICategory: () => BMICategory | null;
  getStreak: () => number;
  getLast7DaysWater: () => DayWaterData[];
};

// ─── Custom Hook ──────────────────────────────────────────────────────────────

/**
 * Custom hook untuk mengakses AppContext dengan type-safety penuh.
 * Gunakan hook ini di semua screen sebagai pengganti `useContext(AppContext) as any`.
 *
 * @example
 * const { user, workouts, addWorkout } = useAppContext();
 */
export function useAppContext(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error(
      '[useAppContext] Hook ini harus digunakan di dalam komponen yang dibungkus <AppProvider>!'
    );
  }
  return context as AppContextType;
}
