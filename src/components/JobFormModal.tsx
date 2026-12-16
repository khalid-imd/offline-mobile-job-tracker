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
import { useFormik } from "formik";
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
import * as Yup from "yup";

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

interface FormValues {
  company: string;
  role: string;
  status: JobStatus;
  salary: string;
  appliedDate: string;
  jobUrl: string;
  notes: string;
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

function isValidCalendarDate(rawDate: string): boolean {
  const match = DATE_PATTERN.exec(rawDate.trim());
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, monthIndex, day);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.getFullYear() === year &&
    parsed.getMonth() === monthIndex &&
    parsed.getDate() === day
  );
}

function parseDateString(rawDate: string): Date {
  if (!isValidCalendarDate(rawDate)) {
    return new Date();
  }

  const match = DATE_PATTERN.exec(rawDate.trim());
  if (!match) {
    return new Date();
  }

  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function buildInitialFormValues(
  initialJob?: JobApplication | null,
): FormValues {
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

const jobFormValidationSchema: Yup.ObjectSchema<FormValues> = Yup.object({
  company: Yup.string()
    .trim()
    .required("Nama perusahaan wajib diisi.")
    .defined(),
  role: Yup.string().trim().required("Posisi / role wajib diisi.").defined(),
  status: Yup.mixed<JobStatus>()
    .oneOf([...JOB_STATUSES], "Status lamaran tidak valid.")
    .required("Status lamaran wajib dipilih."),
  salary: Yup.string().defined(),
  appliedDate: Yup.string()
    .trim()
    .required("Tanggal melamar wajib diisi.")
    .matches(DATE_PATTERN, "Gunakan format tanggal YYYY-MM-DD.")
    .test("valid-calendar-date", "Tanggal melamar tidak valid.", (value) =>
      Boolean(value && isValidCalendarDate(value)),
    )
    .defined(),
  jobUrl: Yup.string()
    .trim()
    .url("Format URL tidak valid (contoh: https://example.com).")
    .defined(),
  notes: Yup.string().defined(),
});

interface UncontrolledPaperInputProps extends Omit<
  React.ComponentProps<typeof TextInput>,
  "value" | "defaultValue" | "render"
> {
  defaultValue: string;
}

/**
 * Wrapper TextInput uncontrolled agar native input mempertahankan posisi kursor saat teks diedit di tengah.
 */
function UncontrolledPaperInput({
  defaultValue,
  ...rest
}: UncontrolledPaperInputProps) {
  return (
    <TextInput
      {...rest}
      defaultValue={defaultValue}
      render={({ value: _ignoredValue, ref: paperRef, ...nativeProps }) => (
        <NativeTextInput
          {...nativeProps}
          ref={
            paperRef as unknown as React.Ref<
              React.ComponentRef<typeof NativeTextInput>
            >
          }
          defaultValue={defaultValue}
        />
      )}
    />
  );
}

/**
 * Dialog form berbasis Formik + Yup untuk menambah atau mengedit lamaran pekerjaan.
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
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [formSessionKey, setFormSessionKey] = useState(0);

  const formik = useFormik<FormValues>({
    initialValues: buildInitialFormValues(initialJob),
    validationSchema: jobFormValidationSchema,
    validateOnBlur: true,
    validateOnChange: false,
    onSubmit: (values, { setSubmitting }) => {
      onSubmit({
        company: values.company.trim(),
        role: values.role.trim(),
        status: values.status,
        salary: toOptionalTrimmed(values.salary),
        appliedDate: values.appliedDate.trim(),
        jobUrl: toOptionalTrimmed(values.jobUrl),
        notes: toOptionalTrimmed(values.notes),
      });
      setSubmitting(false);
    },
  });

  const { resetForm } = formik;

  useEffect(() => {
    setShowDatePicker(false);
    if (visible) {
      resetForm({ values: buildInitialFormValues(initialJob) });
      setFormSessionKey((prev) => prev + 1);
    }
  }, [visible, initialJob, resetForm]);

  const handleTextChange = (
    field: Exclude<keyof FormValues, "status" | "appliedDate">,
    text: string,
  ) => {
    const shouldValidate = Boolean(formik.errors[field]);
    void formik.setFieldValue(field, text, shouldValidate);
  };

  const getFieldError = (field: keyof FormValues): string | undefined => {
    const isFieldVisibleError =
      Boolean(formik.touched[field]) || formik.submitCount > 0;
    return isFieldVisibleError ? formik.errors[field] : undefined;
  };

  const companyError = getFieldError("company");
  const roleError = getFieldError("role");
  const appliedDateError = getFieldError("appliedDate");
  const jobUrlError = getFieldError("jobUrl");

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

    const formattedDate = formatLocalDate(selectedDate);
    void formik.setFieldValue("appliedDate", formattedDate, true);
    void formik.setFieldTouched("appliedDate", true, false);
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
            key={formSessionKey}
            contentContainerStyle={styles.formContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.fieldGroup}>
              <UncontrolledPaperInput
                mode="outlined"
                label="Perusahaan *"
                placeholder="Contoh: Nusantara Tech"
                defaultValue={formik.initialValues.company}
                onChangeText={(text) => handleTextChange("company", text)}
                onBlur={() => void formik.setFieldTouched("company", true)}
                error={Boolean(companyError)}
                autoCapitalize="words"
                returnKeyType="next"
                testID={testID ? `${testID}-company` : undefined}
              />
              {companyError ? (
                <HelperText type="error" visible padding="none">
                  {companyError}
                </HelperText>
              ) : null}
            </View>

            <View style={styles.fieldGroup}>
              <UncontrolledPaperInput
                mode="outlined"
                label="Posisi / Role *"
                placeholder="Contoh: React Native Engineer"
                defaultValue={formik.initialValues.role}
                onChangeText={(text) => handleTextChange("role", text)}
                onBlur={() => void formik.setFieldTouched("role", true)}
                error={Boolean(roleError)}
                autoCapitalize="words"
                returnKeyType="next"
                testID={testID ? `${testID}-role` : undefined}
              />
              {roleError ? (
                <HelperText type="error" visible padding="none">
                  {roleError}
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
                  const isSelected = formik.values.status === status;

                  return (
                    <Chip
                      key={status}
                      mode={isSelected ? "flat" : "outlined"}
                      selected={isSelected}
                      showSelectedOverlay
                      showSelectedCheck
                      compact
                      onPress={() =>
                        void formik.setFieldValue("status", status)
                      }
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
                  value={formik.values.appliedDate}
                  editable={false}
                  error={Boolean(appliedDateError)}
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
                type={appliedDateError ? "error" : "info"}
                visible
                padding="none"
              >
                {appliedDateError ??
                  "Ketuk kolom atau ikon kalender untuk memilih tanggal"}
              </HelperText>
              {showDatePicker ? (
                <DateTimePicker
                  value={parseDateString(formik.values.appliedDate)}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  themeVariant={theme.dark ? "dark" : "light"}
                  onChange={handleDateChange}
                  testID={testID ? `${testID}-date-picker` : undefined}
                />
              ) : null}
            </View>

            <UncontrolledPaperInput
              mode="outlined"
              label="Gaji (Opsional)"
              placeholder="Contoh: Rp 15.000.000 / bln"
              defaultValue={formik.initialValues.salary}
              onChangeText={(text) => handleTextChange("salary", text)}
              onBlur={() => void formik.setFieldTouched("salary", true)}
              returnKeyType="next"
              testID={testID ? `${testID}-salary` : undefined}
            />

            <View style={styles.fieldGroup}>
              <UncontrolledPaperInput
                mode="outlined"
                label="URL Lowongan (Opsional)"
                placeholder="https://..."
                defaultValue={formik.initialValues.jobUrl}
                onChangeText={(text) => handleTextChange("jobUrl", text)}
                onBlur={() => void formik.setFieldTouched("jobUrl", true)}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                returnKeyType="next"
                testID={testID ? `${testID}-job-url` : undefined}
              />
            </View>

            <UncontrolledPaperInput
              mode="outlined"
              label="Catatan (Opsional)"
              placeholder="Tahapan interview, nama HR, atau catatan penting lainnya"
              defaultValue={formik.initialValues.notes}
              onChangeText={(text) => handleTextChange("notes", text)}
              onBlur={() => void formik.setFieldTouched("notes", true)}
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
            onPress={() => formik.handleSubmit()}
            disabled={formik.isSubmitting}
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
