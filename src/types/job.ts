export type JobStatus = "Applied" | "Interview" | "Offer" | "Rejected";

export const JOB_STATUSES: readonly JobStatus[] = [
  "Applied",
  "Interview",
  "Offer",
  "Rejected",
] as const;

export type JobStatusFilter = "All" | JobStatus;

export const JOB_STATUS_FILTERS: readonly JobStatusFilter[] = [
  "All",
  ...JOB_STATUSES,
] as const;

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  status: JobStatus;
  salary?: string;
  appliedDate: string; // Format YYYY-MM-DD, contoh: "2026-12-15"
  jobUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type JobFormValues = Omit<
  JobApplication,
  "id" | "createdAt" | "updatedAt"
>;

export interface JobFilterState {
  selectedStatus: JobStatusFilter;
  searchQuery: string;
}
