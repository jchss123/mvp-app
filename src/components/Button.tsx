import { ReactNode } from "react";
import { StyleSheet, Text, TouchableOpacity, ViewStyle } from "react-native";
import { colors, radius, spacing } from "@theme/tokens";

type Variant = "primary" | "secondary" | "ghost";

type Props = {
  children: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  variant?: Variant;
  style?: ViewStyle;
};

export default function Button({
  children,
  onPress,
  disabled,
  variant = "primary",
  style,
}: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[styles.base, styles[variant], disabled && styles.disabled, style]}
    >
      <Text style={[styles.text, styles[`${variant}Text` as const]]}>
        {children as any}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  primary: {
    backgroundColor: colors.text,
  },
  primaryText: {
    color: colors.surface,
    fontWeight: "700",
  },
  secondary: {
    backgroundColor: colors.muted,
  },
  secondaryText: {
    color: colors.text,
    fontWeight: "700",
  },
  ghost: {
    backgroundColor: "transparent",
  },
  ghostText: {
    color: colors.brand,
    fontWeight: "700",
  },
  disabled: {
    opacity: 0.6,
  },
  text: {
    fontSize: 16,
  },
});

