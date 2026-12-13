import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image, type ImageProps } from "expo-image";
import { Sparkles } from "lucide-react-native";
import { colors, fontFamilies, radii, spacing } from "@/theme";

export type ArtworkTone = "ivory" | "blush" | "lavender" | "sky";

export interface GarmentArtworkProps {
  source?: ImageProps["source"];
  contentFit?: "cover" | "contain";
  contentPosition?: "top" | "center";
  tone?: ArtworkTone;
  tag?: string;
  subtitle?: string;
  aspectRatio?: number;
  borderRadius?: number;
  compact?: boolean;
}

const TONE_MAP: Record<ArtworkTone, { bg: string; inner: string; accent: string }> = {
  ivory: { bg: colors.cream, inner: colors.beige, accent: colors.mocha },
  blush: { bg: "#F7E6EA", inner: colors.blush, accent: colors.charcoal },
  lavender: { bg: "#EEE9F6", inner: colors.lavender, accent: colors.charcoal },
  sky: { bg: "#E7F0F6", inner: colors.sky, accent: colors.charcoal },
};

export function GarmentArtwork({
  source,
  contentFit = "cover",
  contentPosition = "top",
  tone = "ivory",
  tag,
  subtitle = "SNIDEL STUDIO",
  aspectRatio = 3 / 4,
  borderRadius = radii.lg,
  compact = false,
}: GarmentArtworkProps) {
  const palette = TONE_MAP[tone];

  return (
    <View
      style={[
        styles.frame,
        {
          backgroundColor: palette.bg,
          aspectRatio,
          borderRadius,
        },
      ]}
    >
      {source ? (
        <Image
          testID="garment-artwork-image"
          source={source}
          style={StyleSheet.absoluteFill}
          contentFit={contentFit}
          contentPosition={contentPosition}
          cachePolicy="memory-disk"
          transition={200}
        />
      ) : (
        <>
          <View style={[styles.arch, { backgroundColor: palette.inner }]} />
          <View style={styles.center}>
            <Sparkles size={compact ? 16 : 20} color={palette.accent} strokeWidth={1.5} />
            {!compact ? (
              <Text style={[styles.brandText, { color: palette.accent }]} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </>
      )}
      {tag ? (
        <View style={styles.tagPill}>
          <Text style={styles.tagText}>{tag}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: "100%",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  arch: {
    width: "72%",
    height: "76%",
    borderTopLeftRadius: 999,
    borderTopRightRadius: 999,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    opacity: 0.72,
  },
  center: {
    position: "absolute",
    alignItems: "center",
    gap: 6,
  },
  brandText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
  },
  tagPill: {
    position: "absolute",
    bottom: spacing.sm,
    left: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.pill,
    backgroundColor: "rgba(250, 247, 242, 0.92)",
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 10,
    color: colors.textPrimary,
  },
});
