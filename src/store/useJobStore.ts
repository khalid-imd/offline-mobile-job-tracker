import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type {
  JobApplication,
  JobFilterState,
  JobFormValues,
  JobStatusFilter,
} from '../types/job';

export interface JobStoreState extends JobFilterState {
  jobs: JobApplication[];
  isDarkMode: boolean;
  addJob: (values: JobFormValues) => void;
  updateJob: (id: string, values: JobFormValues) => void;
  deleteJob: (id: string) => void;
  setSelectedStatus: (status: JobStatusFilter) => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
  clearAllJobs: () => void;
  toggleTheme: () => void;
  setDarkMode: (value: boolean) => void;
}

type PersistedJobStoreState = Pick<JobStoreState, 'jobs' | 'isDarkMode'>;

const JOB_STORAGE_KEY = 'job-tracker-storage';

function createJobId(): string {
  return `job-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function matchesSearchQuery(
  job: JobApplication,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) {
    return true;
  }

  const searchableFields = [job.company, job.role, job.salary, job.notes];
  return searchableFields.some(
    (field) => field?.toLowerCase().includes(normalizedQuery) ?? false
  );
}

/**
 * Selector murni untuk memfilter daftar lamaran berdasarkan status dan kata kunci.
 */
export function selectFilteredJobs(
  state: Pick<JobStoreState, 'jobs' | 'selectedStatus' | 'searchQuery'>
): JobApplication[] {
  const normalizedQuery = state.searchQuery.trim().toLowerCase();

  return state.jobs.filter((job) => {
    const matchesStatus =
      state.selectedStatus === 'All' || job.status === state.selectedStatus;
    return matchesStatus && matchesSearchQuery(job, normalizedQuery);
  });
}

/**
 * Store Zustand dengan persistensi lokal AsyncStorage untuk menyimpan daftar lamaran kerja.
 */
export const useJobStore = create<JobStoreState>()(
  persist(
    (set) => ({
      jobs: [],
      isDarkMode: false,
      selectedStatus: 'All',
      searchQuery: '',

      addJob: (values) => {
        const timestamp = new Date().toISOString();
        const newJob: JobApplication = {
          ...values,
          id: createJobId(),
          createdAt: timestamp,
          updatedAt: timestamp,
        };

        set((state) => ({
          jobs: [newJob, ...state.jobs],
        }));
      },

      updateJob: (id, values) => {
        const timestamp = new Date().toISOString();

        set((state) => ({
          jobs: state.jobs.map((job) =>
            job.id === id
              ? {
                  ...job,
                  ...values,
                  updatedAt: timestamp,
                }
              : job
          ),
        }));
      },

      deleteJob: (id) => {
        set((state) => ({
          jobs: state.jobs.filter((job) => job.id !== id),
        }));
      },

      setSelectedStatus: (selectedStatus) => {
        set({ selectedStatus });
      },

      setSearchQuery: (searchQuery) => {
        set({ searchQuery });
      },

      resetFilters: () => {
        set({
          selectedStatus: 'All',
          searchQuery: '',
        });
      },

      clearAllJobs: () => {
        set({ jobs: [] });
      },

      toggleTheme: () => {
        set((state) => ({ isDarkMode: !state.isDarkMode }));
      },

      setDarkMode: (value) => {
        set({ isDarkMode: value });
      },
    }),
    {
      name: JOB_STORAGE_KEY,
      storage: createJSONStorage<PersistedJobStoreState>(() => AsyncStorage),
      partialize: (state): PersistedJobStoreState => ({
        jobs: state.jobs,
        isDarkMode: state.isDarkMode,
      }),
    }
  )
);
