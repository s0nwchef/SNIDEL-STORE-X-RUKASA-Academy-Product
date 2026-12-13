import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, fontFamilies, radii, spacing } from "@/theme";

export type BadgeTone = "blush" | "lavender" | "sky" | "mint" | "charcoal" | "cream";

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

const TONE_BG: Record<BadgeTone, string> = {
  blush: colors.blush,
  lavender: colors.lavender,
  sky: colors.sky,
  mint: colors.mint,
  charcoal: colors.charcoal,
  cream: colors.surface,
};

const TONE_TEXT: Record<BadgeTone, string> = {
  blush: colors.charcoal,
  lavender: colors.charcoal,
  sky: colors.charcoal,
  mint: colors.success,
  charcoal: colors.ivory,
  cream: colors.textSecondary,
};

export function Badge({ label, tone = "cream" }: BadgeProps) {
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: TONE_BG[tone] },
        tone === "cream" && styles.creamBorder,
      ]}
    >
      <Text style={[styles.text, { color: TONE_TEXT[tone] }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  creamBorder: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  text: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 11,
    lineHeight: 16,
  },
});
