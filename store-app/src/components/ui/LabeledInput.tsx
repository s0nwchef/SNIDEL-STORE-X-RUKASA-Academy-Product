import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { colors, fontFamilies, radii, spacing } from "@/theme";

export interface LabeledInputProps extends TextInputProps {
  label: string;
  error?: string;
  rightElement?: React.ReactNode;
}

export function LabeledInput({
  label,
  error,
  rightElement,
  style,
  ...rest
}: LabeledInputProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, error ? styles.inputErrorBorder : null]}>
        <TextInput
          placeholderTextColor={colors.mocha}
          style={[styles.input, style]}
          accessibilityLabel={label}
          {...rest}
        />
        {rightElement ? <View style={styles.rightWrap}>{rightElement}</View> : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  label: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 13,
    color: colors.textPrimary,
  },
  inputRow: {
    minHeight: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.ivory,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
  },
  inputErrorBorder: {
    borderColor: colors.error,
  },
  input: {
    flex: 1,
    fontFamily: fontFamilies.sansRegular,
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: spacing.sm,
  },
  rightWrap: {
    marginLeft: spacing.xs,
  },
  errorText: {
    fontFamily: fontFamilies.sansRegular,
    fontSize: 12,
    color: colors.error,
  },
});
