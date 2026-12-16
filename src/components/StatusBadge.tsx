import React from "react";
import { StyleSheet } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { Icon, Surface, Text, useTheme } from "react-native-paper";

import type { JobStatus } from "../types/job";

export type StatusBadgeSize = "sm" | "md";

export interface StatusBadgeProps {
  /** Status lamaran pekerjaan yang akan ditampilkan. */
  status: JobStatus;
  /** Ukuran badge: ringkas ('sm') atau sedang ('md'). Default: 'sm'. */
  size?: StatusBadgeSize;
  /** Tampilkan ikon status di sebelah kiri label. Default: true. */
  showIcon?: boolean;
  /** Style tambahan untuk container badge (mis. margin pada kartu lamaran). */
  style?: StyleProp<ViewStyle>;
  /** Identifier opsional untuk pengujian UI. */
  testID?: string;
}

interface StatusPalette {
  backgroundColor: string;
  borderColor: string;
  foregroundColor: string;
}

interface StatusConfig {
  label: string;
  icon: string;
  light: StatusPalette;
  dark: StatusPalette;
}

interface SizeStyleConfig {
  paddingHorizontal: number;
  paddingVertical: number;
  gap: number;
  iconSize: number;
  fontSize: number;
  lineHeight: number;
}

const STATUS_CONFIG: Readonly<Record<JobStatus, StatusConfig>> = {
  Applied: {
    label: "Applied",
    icon: "send-check-outline",
    light: {
      backgroundColor: "#EFF6FF",
      borderColor: "#BFDBFE",
      foregroundColor: "#1D4ED8",
    },
    dark: {
      backgroundColor: "#172554",
      borderColor: "#1E40AF",
      foregroundColor: "#93C5FD",
    },
  },
  Interview: {
    label: "Interview",
    icon: "calendar-clock-outline",
    light: {
      backgroundColor: "#FFFBEB",
      borderColor: "#FDE68A",
      foregroundColor: "#B45309",
    },
    dark: {
      backgroundColor: "#451A03",
      borderColor: "#92400E",
      foregroundColor: "#FCD34D",
    },
  },
  Offer: {
    label: "Offer",
    icon: "check-circle-outline",
    light: {
      backgroundColor: "#ECFDF5",
      borderColor: "#A7F3D0",
      foregroundColor: "#047857",
    },
    dark: {
      backgroundColor: "#022C22",
      borderColor: "#065F46",
      foregroundColor: "#6EE7B7",
    },
  },
  Rejected: {
    label: "Rejected",
    icon: "close-circle-outline",
    light: {
      backgroundColor: "#FEF2F2",
      borderColor: "#FECACA",
      foregroundColor: "#B91C1C",
    },
    dark: {
      backgroundColor: "#450A0A",
      borderColor: "#991B1B",
      foregroundColor: "#FCA5A5",
    },
  },
};

const SIZE_CONFIG: Readonly<Record<StatusBadgeSize, SizeStyleConfig>> = {
  sm: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 4,
    iconSize: 12,
    fontSize: 11,
    lineHeight: 15,
  },
  md: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 6,
    iconSize: 15,
    fontSize: 13,
    lineHeight: 18,
  },
};

/**
 * Badge ringkas untuk menampilkan status lamaran pada kartu atau detail lamaran.
 */
export function StatusBadge({
  status,
  size = "sm",
  showIcon = true,
  style,
  testID,
}: StatusBadgeProps) {
  const theme = useTheme();
  const config = STATUS_CONFIG[status];
  const sizeSpec = SIZE_CONFIG[size];
  const palette = theme.dark ? config.dark : config.light;

  return (
    <Surface
      elevation={0}
      testID={testID}
      accessibilityRole="text"
      accessibilityLabel={`Status: ${config.label}`}
      style={[
        styles.container,
        {
          backgroundColor: palette.backgroundColor,
          borderColor: palette.borderColor,
          paddingHorizontal: sizeSpec.paddingHorizontal,
          paddingVertical: sizeSpec.paddingVertical,
          gap: sizeSpec.gap,
        },
        style,
      ]}
    >
      {showIcon ? (
        <Icon
          source={config.icon}
          size={sizeSpec.iconSize}
          color={palette.foregroundColor}
        />
      ) : null}
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          {
            color: palette.foregroundColor,
            fontSize: sizeSpec.fontSize,
            lineHeight: sizeSpec.lineHeight,
          },
        ]}
      >
        {config.label}
      </Text>
    </Surface>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: 999,
    borderWidth: 1,
  },
  label: {
    fontWeight: "600",
    letterSpacing: 0.2,
  },
});

export default StatusBadge;
