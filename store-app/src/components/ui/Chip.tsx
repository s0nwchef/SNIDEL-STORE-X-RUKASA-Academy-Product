import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontFamilies, hitTargets, radii, spacing } from "@/theme";

export interface ChipProps {
  label: string;
  active?: boolean;
  dotColor?: string;
  onPress?: () => void;
}

export function Chip({ label, active = false, dotColor, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        active ? styles.chipActive : styles.chipIdle,
        pressed && styles.pressed,
      ]}
    >
      {dotColor && <View style={[styles.dot, { backgroundColor: dotColor }]} />}
      <Text style={[styles.label, active ? styles.labelActive : styles.labelIdle]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: hitTargets.minHeight - 4,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  chipActive: {
    backgroundColor: colors.charcoal,
  },
  chipIdle: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.85,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.pill,
  },
  label: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 13,
  },
  labelActive: {
    color: colors.ivory,
  },
  labelIdle: {
    color: colors.textPrimary,
  },
});
