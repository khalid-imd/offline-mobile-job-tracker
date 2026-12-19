import React, { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput as NativeTextInput,
  View,
} from "react-native";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import {
  Button,
  Chip,
  Dialog,
  HelperText,
  Portal,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";

import {
  JOB_STATUSES,
  type JobApplication,
  type JobFormValues,
  type JobStatus,
} from "../types/job";

export interface JobFormModalProps {
  /** Menentukan apakah modal/dialog form sedang tampil. */
  visible: boolean;
  /** Data lamaran awal untuk mode Edit; kosongkan/null untuk mode Tambah. */
  initialJob?: JobApplication | null;
  /** Callback saat modal ditutup tanpa menyimpan. */
  onDismiss: () => void;
  /** Callback saat form valid dikirimkan. */
  onSubmit: (values: JobFormValues) => void;
  /** Identifier opsional untuk pengujian UI. */
  testID?: string;
}

interface FormState {
  company: string;
  role: string;
  status: JobStatus;
  salary: string;
  appliedDate: string;
  jobUrl: string;
  notes: string;
}

interface FormErrors {
  company?: string;
  role?: string;
  appliedDate?: string;
}

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getTodayDateString(): string {
  return formatLocalDate(new Date());
}

function parseDateString(rawDate: string): Date {
  const match = DATE_PATTERN.exec(rawDate.trim());
  if (!match) {
    return new Date();
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, monthIndex, day);

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== monthIndex ||
    parsed.getDate() !== day
  ) {
    return new Date();
  }

  return parsed;
}

function buildInitialFormState(initialJob?: JobApplication | null): FormState {
  if (initialJob) {
    return {
      company: initialJob.company,
      role: initialJob.role,
      status: initialJob.status,
      salary: initialJob.salary ?? "",
      appliedDate: initialJob.appliedDate,
      jobUrl: initialJob.jobUrl ?? "",
      notes: initialJob.notes ?? "",
    };
  }

  return {
    company: "",
    role: "",
    status: "Applied",
    salary: "",
    appliedDate: getTodayDateString(),
    jobUrl: "",
    notes: "",
  };
}

function toOptionalTrimmed(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function validateForm(form: FormState): FormErrors {
  const errors: FormErrors = {};

  if (form.company.trim().length === 0) {
    errors.company = "Nama perusahaan wajib diisi.";
  }

  if (form.role.trim().length === 0) {
    errors.role = "Posisi / role wajib diisi.";
  }

  const trimmedDate = form.appliedDate.trim();
  if (trimmedDate.length === 0) {
    errors.appliedDate = "Tanggal melamar wajib diisi.";
  } else if (!DATE_PATTERN.test(trimmedDate)) {
    errors.appliedDate = "Gunakan format tanggal YYYY-MM-DD.";
  }

  return errors;
}

function clearFieldError(prev: FormErrors, field: keyof FormState): FormErrors {
  if (field !== "company" && field !== "role" && field !== "appliedDate") {
    return prev;
  }

  return prev[field] ? { ...prev, [field]: undefined } : prev;
}

type FormTextInputProps = Omit<
  React.ComponentProps<typeof TextInput>,
  "defaultValue" | "render"
>;

/**
 * TextInput Paper dengan native input uncontrolled agar kursor tidak lompat
 * saat teks diedit di tengah. `value` hanya dipakai sebagai nilai awal saat mount.
 */
function FormTextInput({ value, ...rest }: FormTextInputProps) {
  const initialValue = React.useRef(value).current;

  return (
    <TextInput
      {...rest}
      defaultValue={initialValue}
      render={({ value: _ignored, ref, ...nativeProps }) => (
        <NativeTextInput
          {...nativeProps}
          // ref={ref as unknown as React.Ref<NativeTextInput>}
          defaultValue={initialValue}
        />
      )}
    />
  );
}

/**
 * Dialog form untuk menambah lamaran pekerjaan baru atau mengedit lamaran yang sudah ada.
 */
export function JobFormModal({
  visible,
  initialJob,
  onDismiss,
  onSubmit,
  testID,
}: JobFormModalProps) {
  const theme = useTheme();
  const isEditMode = Boolean(initialJob);
  const [form, setForm] = useState<FormState>(() =>
    buildInitialFormState(initialJob),
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [formVersion, setFormVersion] = useState(0);

  useEffect(() => {
    setShowDatePicker(false);
    if (visible) {
      setForm(buildInitialFormState(initialJob));
      setErrors({});
      setFormVersion((v) => v + 1);
    }
  }, [visible, initialJob]);

  const openDatePicker = () => {
    setShowDatePicker(true);
  };

  const handleDismiss = () => {
    setShowDatePicker(false);
    onDismiss();
  };

  const handleDateChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    setShowDatePicker(false);

    if (event.type === "dismissed" || !selectedDate) {
      return;
    }

    updateField("appliedDate", formatLocalDate(selectedDate));
  };

  const updateField = <K extends keyof FormState>(
    field: K,
    value: FormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => clearFieldError(prev, field));
  };

  const handleSubmit = () => {
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      company: form.company.trim(),
      role: form.role.trim(),
      status: form.status,
      salary: toOptionalTrimmed(form.salary),
      appliedDate: form.appliedDate.trim(),
      jobUrl: toOptionalTrimmed(form.jobUrl),
      notes: toOptionalTrimmed(form.notes),
    });
  };

  return (
    <Portal>
      <Dialog
        visible={visible}
        onDismiss={handleDismiss}
        style={styles.dialog}
        testID={testID}
      >
        <Dialog.Title style={styles.dialogTitle}>
          {isEditMode ? "Edit Lamaran" : "Tambah Lamaran"}
        </Dialog.Title>

        <Dialog.ScrollArea style={styles.scrollArea}>
          <ScrollView
            key={formVersion}
            contentContainerStyle={styles.formContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.fieldGroup}>
              <FormTextInput
                mode="outlined"
                label="Perusahaan *"
                placeholder="Contoh: Nusantara Tech"
                value={form.company}
                onChangeText={(text) => updateField("company", text)}
                error={Boolean(errors.company)}
                autoCapitalize="words"
                returnKeyType="next"
                testID={testID ? `${testID}-company` : undefined}
              />
              {errors.company ? (
                <HelperText type="error" visible padding="none">
                  {errors.company}
                </HelperText>
              ) : null}
            </View>

            <View style={styles.fieldGroup}>
              <FormTextInput
                mode="outlined"
                label="Posisi / Role *"
                placeholder="Contoh: React Native Engineer"
                value={form.role}
                onChangeText={(text) => updateField("role", text)}
                error={Boolean(errors.role)}
                autoCapitalize="words"
                returnKeyType="next"
                testID={testID ? `${testID}-role` : undefined}
              />
              {errors.role ? (
                <HelperText type="error" visible padding="none">
                  {errors.role}
                </HelperText>
              ) : null}
            </View>

            <View style={styles.statusSection}>
              <Text
                variant="labelLarge"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                Status Lamaran
              </Text>
              <View style={styles.statusChips}>
                {JOB_STATUSES.map((status) => {
                  const isSelected = form.status === status;

                  return (
                    <Chip
                      key={status}
                      mode={isSelected ? "flat" : "outlined"}
                      selected={isSelected}
                      showSelectedOverlay
                      showSelectedCheck
                      compact
                      onPress={() => updateField("status", status)}
                      accessibilityState={{ selected: isSelected }}
                      style={[
                        styles.statusChip,
                        isSelected
                          ? {
                              backgroundColor: theme.colors.secondaryContainer,
                              borderColor: theme.colors.secondaryContainer,
                            }
                          : {
                              borderColor: theme.colors.outlineVariant,
                            },
                      ]}
                      testID={testID ? `${testID}-status-${status}` : undefined}
                    >
                      {status}
                    </Chip>
                  );
                })}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Pressable
                onPress={openDatePicker}
                accessibilityRole="button"
                accessibilityLabel="Pilih tanggal melamar"
              >
                <TextInput
                  mode="outlined"
                  label="Tanggal Melamar *"
                  value={form.appliedDate}
                  editable={false}
                  error={Boolean(errors.appliedDate)}
                  right={
                    <TextInput.Icon
                      icon="calendar"
                      onPress={openDatePicker}
                      forceTextInputFocus={false}
                    />
                  }
                  testID={testID ? `${testID}-applied-date` : undefined}
                />
              </Pressable>
              <HelperText
                type={errors.appliedDate ? "error" : "info"}
                visible
                padding="none"
              >
                {errors.appliedDate ??
                  "Ketuk kolom atau ikon kalender untuk memilih tanggal"}
              </HelperText>
              {showDatePicker ? (
                <DateTimePicker
                  value={parseDateString(form.appliedDate)}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  themeVariant={theme.dark ? "dark" : "light"}
                  onChange={handleDateChange}
                  testID={testID ? `${testID}-date-picker` : undefined}
                />
              ) : null}
            </View>

            <FormTextInput
              mode="outlined"
              label="Gaji (Opsional)"
              placeholder="Contoh: Rp 15.000.000 / bln"
              value={form.salary}
              onChangeText={(text) => updateField("salary", text)}
              returnKeyType="next"
              testID={testID ? `${testID}-salary` : undefined}
            />

            <FormTextInput
              mode="outlined"
              label="URL Lowongan (Opsional)"
              placeholder="https://..."
              value={form.jobUrl}
              onChangeText={(text) => updateField("jobUrl", text)}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              returnKeyType="next"
              testID={testID ? `${testID}-job-url` : undefined}
            />

            <FormTextInput
              mode="outlined"
              label="Catatan (Opsional)"
              placeholder="Tahapan interview, nama HR, atau catatan penting lainnya"
              value={form.notes}
              onChangeText={(text) => updateField("notes", text)}
              multiline
              numberOfLines={3}
              style={styles.notesInput}
              testID={testID ? `${testID}-notes` : undefined}
            />
          </ScrollView>
        </Dialog.ScrollArea>

        <Dialog.Actions style={styles.actions}>
          <Button
            mode="text"
            onPress={handleDismiss}
            testID={testID ? `${testID}-cancel` : undefined}
          >
            Batal
          </Button>
          <Button
            mode="contained"
            onPress={handleSubmit}
            testID={testID ? `${testID}-submit` : undefined}
          >
            {isEditMode ? "Simpan Perubahan" : "Simpan"}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  dialog: {
    borderRadius: 18,
    maxHeight: "86%",
  },
  dialogTitle: {
    fontWeight: "700",
  },
  scrollArea: {
    paddingHorizontal: 0,
    maxHeight: 460,
  },
  formContent: {
    paddingHorizontal: 24,
    paddingVertical: 8,
    gap: 12,
  },
  fieldGroup: {
    gap: 2,
  },
  statusSection: {
    gap: 8,
    paddingVertical: 2,
  },
  statusChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  statusChip: {
    borderRadius: 999,
  },
  notesInput: {
    minHeight: 88,
  },
  actions: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 4,
  },
});

export default JobFormModal;
