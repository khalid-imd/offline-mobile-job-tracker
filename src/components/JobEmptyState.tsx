import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { Button, Icon, Surface, Text, useTheme } from 'react-native-paper';

export interface JobEmptyStateProps {
  /** Menandakan apakah daftar kosong akibat filter/pencarian aktif. */
  isFiltered: boolean;
  /** Callback untuk menambah lamaran pekerjaan baru. */
  onAddJob: () => void;
  /** Callback opsional untuk mereset filter dan kata kunci pencarian. */
  onResetFilters?: () => void;
  /** Style tambahan untuk container empty state. */
  style?: StyleProp<ViewStyle>;
  /** Identifier opsional untuk pengujian UI. */
  testID?: string;
}

type EmptyStateVariant = 'empty' | 'filtered';

interface EmptyStateCopy {
  icon: string;
  title: string;
  description: string;
}

const EMPTY_STATE_CONTENT: Readonly<Record<EmptyStateVariant, EmptyStateCopy>> = {
  empty: {
    icon: 'briefcase-plus-outline',
    title: 'Belum ada lamaran tersimpan',
    description:
      'Mulai catat lamaran kerja Anda agar progres rekrutmen lebih mudah dipantau.',
  },
  filtered: {
    icon: 'file-search-outline',
    title: 'Tidak ada lamaran yang cocok',
    description:
      'Coba ubah filter status atau kata kunci pencarian untuk menampilkan lamaran lainnya.',
  },
};

/**
 * Tampilan kosong untuk daftar lamaran kerja, baik saat belum ada data maupun saat hasil filter kosong.
 */
export function JobEmptyState({
  isFiltered,
  onAddJob,
  onResetFilters,
  style,
  testID,
}: JobEmptyStateProps) {
  const theme = useTheme();
  const variant: EmptyStateVariant = isFiltered ? 'filtered' : 'empty';
  const copy = EMPTY_STATE_CONTENT[variant];

  return (
    <Surface
      mode="flat"
      elevation={0}
      testID={testID}
      style={[
        styles.surface,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.outlineVariant,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.iconWrapper,
          { backgroundColor: theme.colors.secondaryContainer },
        ]}
      >
        <Icon
          source={copy.icon}
          size={28}
          color={theme.colors.onSecondaryContainer}
        />
      </View>

      <View style={styles.textBlock}>
        <Text
          variant="titleMedium"
          style={[styles.title, { color: theme.colors.onSurface }]}
          testID={testID ? `${testID}-title` : undefined}
        >
          {copy.title}
        </Text>
        <Text
          variant="bodyMedium"
          style={[styles.description, { color: theme.colors.onSurfaceVariant }]}
          testID={testID ? `${testID}-description` : undefined}
        >
          {copy.description}
        </Text>
      </View>

      {!isFiltered ? (
        <Button
          mode="contained"
          icon="plus"
          onPress={onAddJob}
          style={styles.actionButton}
          accessibilityLabel="Tambah lamaran pertama"
          testID={testID ? `${testID}-add-button` : undefined}
        >
          Tambah Lamaran Pertama
        </Button>
      ) : onResetFilters ? (
        <Button
          mode="contained-tonal"
          icon="filter-off-outline"
          onPress={onResetFilters}
          style={styles.actionButton}
          accessibilityLabel="Reset filter pencarian"
          testID={testID ? `${testID}-reset-button` : undefined}
        >
          Reset Filter
        </Button>
      ) : null}
    </Surface>
  );
}

const styles = StyleSheet.create({
  surface: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 24,
    paddingVertical: 32,
    alignItems: 'center',
    gap: 16,
  },
  iconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontWeight: '700',
    textAlign: 'center',
  },
  description: {
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 300,
  },
  actionButton: {
    marginTop: 4,
    borderRadius: 12,
  },
});

export default JobEmptyState;
