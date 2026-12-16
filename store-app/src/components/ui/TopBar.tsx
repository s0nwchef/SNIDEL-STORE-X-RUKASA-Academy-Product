import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ChevronLeft, LayoutGrid, ShoppingBag } from "lucide-react-native";
import { colors, fontFamilies, hitTargets, radii, spacing } from "@/theme";

export interface TopBarProps {
  title?: string;
  leftMode?: "back" | "menu" | "none";
  onLeftPress?: () => void;
  bagCount?: number;
  onBagPress?: () => void;
  rightSlot?: React.ReactNode;
}

export function TopBar({
  title = "SNIDEL",
  leftMode = "back",
  onLeftPress,
  bagCount,
  onBagPress,
  rightSlot,
}: TopBarProps) {
  const router = useRouter();

  const handleLeft = () => {
    if (onLeftPress) {
      onLeftPress();
      return;
    }
    if (leftMode === "back") {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/");
      }
    }
  };

  const handleBag = () => {
    if (onBagPress) {
      onBagPress();
      return;
    }
    router.push("/(tabs)/cart");
  };

  return (
    <View style={styles.container}>
      <View style={styles.sideLeft}>
        {leftMode !== "none" ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={leftMode === "back" ? "Quay lại" : "Mở menu"}
            onPress={handleLeft}
            style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
          >
            {leftMode === "back" ? (
              <ChevronLeft size={20} color={colors.textPrimary} strokeWidth={1.9} />
            ) : (
              <LayoutGrid size={18} color={colors.textPrimary} strokeWidth={1.8} />
            )}
          </Pressable>
        ) : (
          <View style={styles.placeholder} />
        )}
      </View>

      <Text
        numberOfLines={1}
        style={[styles.title, title === "SNIDEL" && styles.brandTitle]}
      >
        {title}
      </Text>

      <View style={styles.sideRight}>
        {rightSlot}
        {bagCount !== undefined && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Giỏ hàng, ${bagCount} sản phẩm`}
            onPress={handleBag}
            style={({ pressed }) => [styles.circleBtn, pressed && styles.pressed]}
          >
            <ShoppingBag size={18} color={colors.textPrimary} strokeWidth={1.8} />
            {bagCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{bagCount > 99 ? "99+" : bagCount}</Text>
              </View>
            )}
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background,
    minHeight: 56,
  },
  sideLeft: {
    minWidth: hitTargets.minHeight,
    alignItems: "flex-start",
  },
  sideRight: {
    minWidth: hitTargets.minHeight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: spacing.xs,
  },
  placeholder: {
    width: hitTargets.minHeight,
    height: hitTargets.minHeight,
  },
  circleBtn: {
    width: hitTargets.minHeight,
    height: hitTargets.minHeight,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.8,
  },
  title: {
    flex: 1,
    textAlign: "center",
    fontFamily: fontFamilies.displayBold,
    fontSize: 17,
    letterSpacing: 0.3,
    color: colors.textPrimary,
    marginHorizontal: spacing.sm,
  },
  brandTitle: {
    fontFamily: fontFamilies.logo,
    fontSize: 21,
    letterSpacing: 3.2,
  },
  badge: {
    position: "absolute",
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: radii.pill,
    backgroundColor: colors.charcoal,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 9,
    color: colors.ivory,
  },
});
