import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Linking,
  StyleSheet,
  View,
  type ListRenderItem,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { FAB, IconButton, Snackbar, Text, useTheme } from 'react-native-paper';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { JobCard } from '../components/JobCard';
import { JobEmptyState } from '../components/JobEmptyState';
import { JobFormModal } from '../components/JobFormModal';
import { StatusFilterBar } from '../components/StatusFilterBar';
import { selectFilteredJobs, useJobStore } from '../store/useJobStore';
import type { JobApplication, JobFormValues } from '../types/job';

export interface JobTrackerScreenProps {
  /** Status mode gelap saat ini. */
  isDarkMode: boolean;
  /** Callback untuk mengganti tema antara Light dan Dark mode. */
  onToggleTheme: () => void;
}

function ListItemSeparator() {
  return <View style={styles.itemSeparator} />;
}

/**
 * Layar utama pelacakan lamaran pekerjaan (daftar, filter, tambah, edit, hapus).
 */
export function JobTrackerScreen({
  isDarkMode,
  onToggleTheme,
}: JobTrackerScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const jobs = useJobStore((state) => state.jobs);
  const selectedStatus = useJobStore((state) => state.selectedStatus);
  const searchQuery = useJobStore((state) => state.searchQuery);
  const addJob = useJobStore((state) => state.addJob);
  const updateJob = useJobStore((state) => state.updateJob);
  const deleteJob = useJobStore((state) => state.deleteJob);
  const setSelectedStatus = useJobStore((state) => state.setSelectedStatus);
  const setSearchQuery = useJobStore((state) => state.setSearchQuery);
  const resetFilters = useJobStore((state) => state.resetFilters);

  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingJob, setEditingJob] = useState<JobApplication | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const filteredJobs = useMemo(
    () => selectFilteredJobs({ jobs, selectedStatus, searchQuery }),
    [jobs, selectedStatus, searchQuery]
  );

  const hasActiveFilter =
    selectedStatus !== 'All' || searchQuery.trim().length > 0;

  const handleOpenAddModal = () => {
    setEditingJob(null);
    setIsFormVisible(true);
  };

  const handleOpenEditModal = (job: JobApplication) => {
    setEditingJob(job);
    setIsFormVisible(true);
  };

  const handleDismissModal = () => {
    setIsFormVisible(false);
    setEditingJob(null);
  };

  const handleSubmitForm = (values: JobFormValues) => {
    if (editingJob) {
      updateJob(editingJob.id, values);
      setFeedbackMessage(`Lamaran "${values.role}" berhasil diperbarui`);
    } else {
      addJob(values);
      setFeedbackMessage(`Lamaran "${values.role}" berhasil ditambahkan`);
    }

    handleDismissModal();
  };

  const handleDeleteJob = (job: JobApplication) => {
    deleteJob(job.id);
    setFeedbackMessage(`Lamaran "${job.role}" dihapus`);
  };

  const handleOpenUrl = async (url: string) => {
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (!canOpen) {
        setFeedbackMessage(`Tautan tidak dapat dibuka: ${url}`);
        return;
      }
      await Linking.openURL(url);
    } catch {
      setFeedbackMessage(`Gagal membuka tautan: ${url}`);
    }
  };

  const renderJobItem: ListRenderItem<JobApplication> = ({ item }) => (
    <JobCard
      job={item}
      onEdit={handleOpenEditModal}
      onDelete={handleDeleteJob}
      onOpenUrl={handleOpenUrl}
    />
  );

  const fabBottomOffset = Math.max(insets.bottom, 16) + 8;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />

      <View
        style={[styles.container, { backgroundColor: theme.colors.background }]}
      >
        <View style={styles.headerRow}>
          <View style={styles.header}>
            <Text
              variant="headlineSmall"
              style={[styles.title, { color: theme.colors.onSurface }]}
            >
              Job Tracker
            </Text>
            <Text
              variant="bodyMedium"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              Catat dan pantau progres lamaran kerja Anda.
            </Text>
          </View>

          <IconButton
            mode="contained-tonal"
            icon={isDarkMode ? 'weather-sunny' : 'weather-night'}
            onPress={onToggleTheme}
            accessibilityLabel={
              isDarkMode ? 'Aktifkan Light mode' : 'Aktifkan Dark mode'
            }
            testID="theme-toggle-button"
          />
        </View>

        <StatusFilterBar
          selectedStatus={selectedStatus}
          onSelectStatus={setSelectedStatus}
          searchQuery={searchQuery}
          onChangeSearch={setSearchQuery}
          totalCount={jobs.length}
          filteredCount={filteredJobs.length}
          onResetFilters={resetFilters}
        />

        <FlatList
          data={filteredJobs}
          keyExtractor={(item) => item.id}
          renderItem={renderJobItem}
          ItemSeparatorComponent={ListItemSeparator}
          ListEmptyComponent={
            <JobEmptyState
              isFiltered={hasActiveFilter && jobs.length > 0}
              onAddJob={handleOpenAddModal}
              onResetFilters={resetFilters}
            />
          }
          style={styles.list}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: fabBottomOffset + 76 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />
      </View>

      <FAB
        icon="plus"
        onPress={handleOpenAddModal}
        accessibilityLabel="Tambah lamaran pekerjaan"
        style={[styles.fab, { bottom: fabBottomOffset }]}
      />

      <JobFormModal
        visible={isFormVisible}
        initialJob={editingJob}
        onDismiss={handleDismissModal}
        onSubmit={handleSubmitForm}
      />

      <Snackbar
        visible={feedbackMessage !== null}
        onDismiss={() => setFeedbackMessage(null)}
        duration={2500}
      >
        {feedbackMessage ?? ''}
      </Snackbar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  header: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontWeight: '700',
  },
  list: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  listContent: {
    flexGrow: 1,
    backgroundColor: 'transparent',
    paddingTop: 4,
  },
  itemSeparator: {
    height: 12,
  },
  fab: {
    position: 'absolute',
    right: 16,
  },
});

export default JobTrackerScreen;
