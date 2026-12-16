import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { Button, Chip, Searchbar, Text, useTheme } from "react-native-paper";

import { JOB_STATUS_FILTERS, type JobStatusFilter } from "../types/job";

export interface StatusFilterBarProps {
  /** Filter status lamaran yang sedang dipilih. */
  selectedStatus: JobStatusFilter;
  /** Callback saat pengguna memilih salah satu chip status. */
  onSelectStatus: (status: JobStatusFilter) => void;
  /** Kata kunci pencarian saat ini. */
  searchQuery: string;
  /** Callback saat teks pencarian berubah. */
  onChangeSearch: (query: string) => void;
  /** Jumlah total seluruh data lamaran. */
  totalCount: number;
  /** Jumlah data lamaran setelah filter dan pencarian diterapkan. */
  filteredCount: number;
  /** Callback opsional untuk mereset seluruh filter dan pencarian. */
  onResetFilters?: () => void;
  /** Style tambahan untuk container bar filter. */
  style?: StyleProp<ViewStyle>;
  /** Identifier opsional untuk pengujian UI. */
  testID?: string;
}

const FILTER_LABELS: Readonly<Record<JobStatusFilter, string>> = {
  All: "All",
  Applied: "Applied",
  Interview: "Interview",
  Offer: "Offer",
  Rejected: "Rejected",
};

/**
 * Bilah pencarian, filter status horizontal, ringkasan jumlah data, dan tombol reset filter.
 */
export function StatusFilterBar({
  selectedStatus,
  onSelectStatus,
  searchQuery,
  onChangeSearch,
  totalCount,
  filteredCount,
  onResetFilters,
  style,
  testID,
}: StatusFilterBarProps) {
  const theme = useTheme();
  const hasActiveFilter =
    selectedStatus !== "All" || searchQuery.trim().length > 0;

  const handleResetFilters = () => {
    if (onResetFilters) {
      onResetFilters();
      return;
    }
    onSelectStatus("All");
    onChangeSearch("");
  };

  return (
    <View testID={testID} style={[styles.container, style]}>
      <Searchbar
        value={searchQuery}
        onChangeText={onChangeSearch}
        placeholder="Cari perusahaan, posisi, gaji, atau catatan..."
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        elevation={0}
        searchAccessibilityLabel="Cari lamaran pekerjaan"
        clearAccessibilityLabel="Hapus kata kunci pencarian"
        style={[
          styles.searchbar,
          {
            backgroundColor: theme.colors.surfaceVariant,
            borderColor: theme.colors.outlineVariant,
          },
        ]}
        inputStyle={styles.searchInput}
        testID={testID ? `${testID}-searchbar` : undefined}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.chipsContent}
        accessibilityRole="tablist"
        accessibilityLabel="Filter status lamaran"
      >
        {JOB_STATUS_FILTERS.map((status) => {
          const isSelected = selectedStatus === status;
          const label = FILTER_LABELS[status];

          return (
            <Chip
              key={status}
              mode={isSelected ? "flat" : "outlined"}
              selected={isSelected}
              showSelectedOverlay
              showSelectedCheck
              compact
              onPress={() => onSelectStatus(status)}
              accessibilityLabel={`Filter status ${label}`}
              accessibilityState={{ selected: isSelected }}
              style={[
                styles.chip,
                isSelected
                  ? {
                      backgroundColor: theme.colors.secondaryContainer,
                      borderColor: theme.colors.secondaryContainer,
                    }
                  : {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.outlineVariant,
                    },
              ]}
              textStyle={[
                styles.chipText,
                {
                  color: isSelected
                    ? theme.colors.onSecondaryContainer
                    : theme.colors.onSurfaceVariant,
                },
              ]}
              testID={testID ? `${testID}-chip-${status}` : undefined}
            >
              {label}
            </Chip>
          );
        })}
      </ScrollView>

      <View style={styles.summaryRow}>
        <Text
          variant="bodySmall"
          style={[styles.summaryText, { color: theme.colors.onSurfaceVariant }]}
          testID={testID ? `${testID}-summary` : undefined}
        >
          Menampilkan {filteredCount} dari {totalCount} lamaran
        </Text>

        {hasActiveFilter ? (
          <Button
            mode="text"
            compact
            icon="filter-off-outline"
            onPress={handleResetFilters}
            contentStyle={styles.resetButtonContent}
            labelStyle={styles.resetButtonLabel}
            accessibilityLabel="Reset filter dan pencarian"
            testID={testID ? `${testID}-reset` : undefined}
          >
            Reset filter
          </Button>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  searchbar: {
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 46,
  },
  searchInput: {
    minHeight: 46,
    fontSize: 14,
  },
  chipsContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "500",
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 28,
    gap: 8,
  },
  summaryText: {
    flexShrink: 1,
  },
  resetButtonContent: {
    paddingHorizontal: 4,
  },
  resetButtonLabel: {
    fontSize: 12,
    marginVertical: 2,
  },
});

export default StatusFilterBar;
