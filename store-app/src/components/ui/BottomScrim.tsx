import React, { useId } from "react";
import { StyleSheet, View, type DimensionValue } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

export interface BottomScrimProps {
  height?: DimensionValue;
  position?: "bottom" | "top";
  maxOpacity?: number;
}

export const BottomScrim = React.memo(function BottomScrim({
  height = "48%",
  position = "bottom",
  maxOpacity = 0.78,
}: BottomScrimProps) {
  const rawId = useId();
  const gradId = `scrim_${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const isTop = position === "top";

  const stops = isTop
    ? [
        { offset: "0", opacity: maxOpacity },
        { offset: "0.55", opacity: maxOpacity * 0.35 },
        { offset: "1", opacity: 0 },
      ]
    : [
        { offset: "0", opacity: 0 },
        { offset: "0.48", opacity: maxOpacity * 0.36 },
        { offset: "1", opacity: maxOpacity },
      ];

  return (
    <View
      pointerEvents="none"
      style={[
        styles.container,
        { height },
        isTop ? styles.top : styles.bottom,
      ]}
    >
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            {stops.map((stop) => (
              <Stop
                key={stop.offset}
                offset={stop.offset}
                stopColor="#1F1B1A"
                stopOpacity={stop.opacity}
              />
            ))}
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${gradId})`} />
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
  },
  bottom: {
    bottom: 0,
  },
  top: {
    top: 0,
  },
});
