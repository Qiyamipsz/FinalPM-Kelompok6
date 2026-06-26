import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';

type StatCardProps = {
  emoji: string;
  label: string;
  value: string | number;
  unit?: string;
  valueColor?: string;
  style?: ViewStyle;
};

/**
 * Komponen kartu statistik yang reusable.
 * Digunakan untuk menampilkan satu metrik dengan emoji, label, dan nilai.
 *
 * @example
 * <StatCard emoji="🔥" label="Total Kalori" value={320} unit="kcal" />
 */
export function StatCard({
  emoji,
  label,
  value,
  unit,
  valueColor = '#172B4D',
  style,
}: StatCardProps) {
  return (
    <View style={[styles.card, style]}>
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: valueColor }]}>
        {value}
        {unit ? <Text style={styles.unit}> {unit}</Text> : null}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 0.48,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8EDF2',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  emoji: {
    fontSize: 28,
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    color: '#7A869A',
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 4,
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  unit: {
    fontSize: 12,
    fontWeight: '500',
    color: '#7A869A',
  },
});
