import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Minus, Plus } from "lucide-react-native";
import { colors, fontFamilies, hitTargets, radii } from "@/theme";

export interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
}

export function QuantityStepper({
  value,
  min = 1,
  max = 20,
  onChange,
}: QuantityStepperProps) {
  const canDecrement = value > min;
  const canIncrement = value < max;

  return (
    <View style={styles.pill}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Giảm số lượng"
        disabled={!canDecrement}
        onPress={() => canDecrement && onChange(value - 1)}
        style={({ pressed }) => [
          styles.stepBtn,
          !canDecrement && styles.disabled,
          pressed && canDecrement && styles.pressed,
        ]}
      >
        <Minus size={14} color={colors.textPrimary} strokeWidth={2} />
      </Pressable>

      <Text style={styles.valueText}>{value}</Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Tăng số lượng"
        disabled={!canIncrement}
        onPress={() => canIncrement && onChange(value + 1)}
        style={({ pressed }) => [
          styles.stepBtn,
          !canIncrement && styles.disabled,
          pressed && canIncrement && styles.pressed,
        ]}
      >
        <Plus size={14} color={colors.textPrimary} strokeWidth={2} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "#FFFFFF",
    height: hitTargets.minHeight,
    paddingHorizontal: 4,
  },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: {
    opacity: 0.35,
  },
  pressed: {
    backgroundColor: colors.cream,
  },
  valueText: {
    minWidth: 26,
    textAlign: "center",
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
});
