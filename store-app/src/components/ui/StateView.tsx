import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { AlertCircle, PackageOpen } from "lucide-react-native";
import { colors, fontFamilies, radii, spacing } from "@/theme";
import { Button } from "./Button";

export type StateViewKind = "loading" | "error" | "empty";

export interface StateViewProps {
  kind: StateViewKind;
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const DEFAULT_TITLES: Record<StateViewKind, string> = {
  loading: "Đang tải dữ liệu",
  error: "Không lấy được dữ liệu",
  empty: "Chưa có dữ liệu",
};

const DEFAULT_MESSAGES: Record<StateViewKind, string> = {
  loading: "Vui lòng đợi trong giây lát…",
  error: "Đã xảy ra sự cố khi kết nối máy chủ. Bạn có thể thử lại.",
  empty: "Hiện chưa có mục nào để hiển thị.",
};

export function StateView({
  kind,
  title,
  message,
  actionLabel,
  onAction,
}: StateViewProps) {
  const resolvedTitle = title ?? DEFAULT_TITLES[kind];
  const resolvedMessage = message ?? DEFAULT_MESSAGES[kind];

  return (
    <View
      style={styles.container}
      accessibilityLiveRegion={kind === "error" ? "assertive" : "polite"}
    >
      <View style={styles.iconWrap}>
        {kind === "loading" && (
          <ActivityIndicator size="small" color={colors.textPrimary} />
        )}
        {kind === "error" && (
          <AlertCircle size={24} color={colors.error} strokeWidth={1.75} />
        )}
        {kind === "empty" && (
          <PackageOpen size={24} color={colors.textSecondary} strokeWidth={1.75} />
        )}
      </View>

      <Text style={styles.title}>{resolvedTitle}</Text>
      <Text style={styles.message}>{resolvedMessage}</Text>

      {onAction && (
        <View style={styles.actionWrap}>
          <Button
            label={actionLabel ?? (kind === "error" ? "Thử lại" : "Làm mới")}
            variant="secondary"
            onPress={onAction}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  title: {
    fontFamily: fontFamilies.displaySemiBold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.textPrimary,
    textAlign: "center",
  },
  message: {
    fontFamily: fontFamilies.sansRegular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: "center",
    maxWidth: 320,
  },
  actionWrap: {
    marginTop: spacing.sm,
  },
});
