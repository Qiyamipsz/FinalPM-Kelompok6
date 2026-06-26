import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
} from 'react-native';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  isLoading?: boolean;
  color?: string;
  disabled?: boolean;
  style?: ViewStyle;
};

/**
 * Komponen tombol utama yang reusable dengan dukungan loading state.
 *
 * @example
 * <PrimaryButton label="Simpan" onPress={handleSave} isLoading={isSaving} />
 * <PrimaryButton label="Hapus" onPress={handleDelete} color="#FF5630" />
 */
export function PrimaryButton({
  label,
  onPress,
  isLoading = false,
  color = '#0052FF',
  disabled = false,
  style,
}: PrimaryButtonProps) {
  const isDisabled = isLoading || disabled;

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: color }, isDisabled && styles.disabled, style]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {isLoading ? (
        <ActivityIndicator color="#FFFFFF" size="small" />
      ) : (
        <Text style={styles.text}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  disabled: {
    opacity: 0.6,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
