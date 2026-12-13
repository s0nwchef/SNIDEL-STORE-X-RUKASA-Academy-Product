import React from "react";
import { StyleSheet, View } from "react-native";
import { colors, spacing } from "@/theme";

export interface DashedDividerProps {
  verticalMargin?: number;
}

export function DashedDivider({ verticalMargin = spacing.md }: DashedDividerProps) {
  return (
    <View
      style={[
        styles.line,
        { marginVertical: verticalMargin },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  line: {
    height: 1,
    width: "100%",
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
  },
});
