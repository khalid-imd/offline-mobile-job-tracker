import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { Button, Card, Divider, Icon, Text, useTheme } from 'react-native-paper';

import { StatusBadge } from './StatusBadge';
import type { JobApplication } from '../types/job';

export interface JobCardProps {
  /** Data lamaran pekerjaan yang ditampilkan pada kartu. */
  job: JobApplication;
  /** Callback saat tombol Edit ditekan. */
  onEdit: (job: JobApplication) => void;
  /** Callback saat tombol Hapus ditekan. */
  onDelete: (job: JobApplication) => void;
  /** Callback opsional saat pengguna membuka tautan lowongan. */
  onOpenUrl?: (url: string) => void;
  /** Style tambahan untuk container kartu. */
  style?: StyleProp<ViewStyle>;
  /** Identifier opsional untuk pengujian UI. */
  testID?: string;
}

const SHORT_MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Ags',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Memformat string tanggal YYYY-MM-DD menjadi label ringkas (mis. "15 Des 2026").
 */
function formatAppliedDate(rawDate: string): string {
  const match = DATE_PATTERN.exec(rawDate.trim());
  if (!match) {
    return rawDate;
  }

  const year = match[1];
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthLabel = SHORT_MONTHS_ID[monthIndex];

  if (!monthLabel || Number.isNaN(day) || day < 1 || day > 31) {
    return rawDate;
  }

  return `${day} ${monthLabel} ${year}`;
}

interface MetaItemProps {
  icon: string;
  label: string;
  color: string;
  testID?: string;
}

function MetaItem({ icon, label, color, testID }: MetaItemProps) {
  return (
    <View style={styles.metaItem} testID={testID}>
      <Icon source={icon} size={15} color={color} />
      <Text
        variant="bodySmall"
        numberOfLines={1}
        style={[styles.metaText, { color }]}
      >
        {label}
      </Text>
    </View>
  );
}

/**
 * Kartu ringkas untuk menampilkan informasi utama sebuah lamaran pekerjaan.
 */
export function JobCard({
  job,
  onEdit,
  onDelete,
  onOpenUrl,
  style,
  testID,
}: JobCardProps) {
  const theme = useTheme();
  const formattedDate = formatAppliedDate(job.appliedDate);
  const salary = job.salary?.trim();
  const notes = job.notes?.trim();
  const jobUrl = job.jobUrl?.trim();
  const canOpenUrl = Boolean(jobUrl && onOpenUrl);

  return (
    <Card
      mode="outlined"
      testID={testID}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.outlineVariant,
        },
        style,
      ]}
    >
      <Card.Content style={styles.content}>
        <View style={styles.headerRow}>
          <View style={styles.titleBlock}>
            <Text
              variant="titleMedium"
              numberOfLines={2}
              style={[styles.roleText, { color: theme.colors.onSurface }]}
            >
              {job.role}
            </Text>
            <Text
              variant="bodyMedium"
              numberOfLines={1}
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              {job.company}
            </Text>
          </View>

          <StatusBadge
            status={job.status}
            size="sm"
            testID={testID ? `${testID}-status` : undefined}
          />
        </View>

        <View style={styles.metaRow}>
          <MetaItem
            icon="calendar-outline"
            label={`Dilamar ${formattedDate}`}
            color={theme.colors.onSurfaceVariant}
            testID={testID ? `${testID}-date` : undefined}
          />
          {salary ? (
            <MetaItem
              icon="cash-multiple"
              label={salary}
              color={theme.colors.onSurfaceVariant}
              testID={testID ? `${testID}-salary` : undefined}
            />
          ) : null}
        </View>

        {notes ? (
          <Text
            variant="bodySmall"
            numberOfLines={2}
            ellipsizeMode="tail"
            style={[
              styles.notesText,
              {
                color: theme.colors.onSurfaceVariant,
                backgroundColor: theme.colors.surfaceVariant,
              },
            ]}
            testID={testID ? `${testID}-notes` : undefined}
          >
            {notes}
          </Text>
        ) : null}
      </Card.Content>

      <Divider style={{ backgroundColor: theme.colors.outlineVariant }} />

      <Card.Actions style={styles.actions}>
        <View style={styles.leftActions}>
          {canOpenUrl && jobUrl && onOpenUrl ? (
            <Button
              mode="text"
              compact
              icon="open-in-new"
              onPress={() => onOpenUrl(jobUrl)}
              accessibilityLabel={`Buka tautan lowongan ${job.role} di ${job.company}`}
              testID={testID ? `${testID}-open-url` : undefined}
            >
              Buka Link
            </Button>
          ) : null}
        </View>

        <View style={styles.rightActions}>
          <Button
            mode="text"
            compact
            icon="pencil-outline"
            onPress={() => onEdit(job)}
            accessibilityLabel={`Edit lamaran ${job.role} di ${job.company}`}
            testID={testID ? `${testID}-edit` : undefined}
          >
            Edit
          </Button>
          <Button
            mode="text"
            compact
            icon="trash-can-outline"
            textColor={theme.colors.error}
            onPress={() => onDelete(job)}
            accessibilityLabel={`Hapus lamaran ${job.role} di ${job.company}`}
            testID={testID ? `${testID}-delete` : undefined}
          >
            Hapus
          </Button>
        </View>
      </Card.Actions>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
  },
  content: {
    gap: 10,
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  roleText: {
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
  },
  metaText: {
    flexShrink: 1,
  },
  notesText: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    lineHeight: 18,
  },
  actions: {
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
});

export default JobCard;
