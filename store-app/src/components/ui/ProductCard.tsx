import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { ImageProps } from "expo-image";
import { Heart, ShoppingBag } from "lucide-react-native";
import { formatVnd } from "@/lib/format";
import { colors, fontFamilies, radii, spacing } from "@/theme";
import { GarmentArtwork, type ArtworkTone } from "./GarmentArtwork";

export interface ProductCardProps {
  name: string;
  price: number;
  imageSource?: ImageProps["source"];
  colorHex?: string;
  artworkTone?: ArtworkTone;
  editionTag?: string;
  outOfStockLabel?: string;
  onPress?: () => void;
  onQuickAdd?: () => void;
}

export const ProductCard = React.memo(function ProductCard({
  name,
  price,
  imageSource,
  colorHex = colors.blush,
  artworkTone = "ivory",
  editionTag,
  outOfStockLabel,
  onPress,
  onQuickAdd,
}: ProductCardProps) {
  const [liked, setLiked] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.mediaBox}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Xem sản phẩm ${name}`}
          onPress={onPress}
          style={({ pressed }) => pressed && styles.cardPressed}
        >
          <GarmentArtwork
            source={imageSource}
            tone={artworkTone}
            tag={outOfStockLabel}
            aspectRatio={3 / 4.2}
            borderRadius={20}
          />
        </Pressable>

        <View pointerEvents="none" style={[styles.swatchRing, { borderColor: colorHex }]}>
          <View style={[styles.swatchCore, { backgroundColor: colorHex }]} />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={liked ? `Bỏ thích ${name}` : `Yêu thích ${name}`}
          onPress={() => setLiked((prev) => !prev)}
          hitSlop={8}
          style={styles.heartBtn}
        >
          <Heart
            size={16}
            color={liked ? colors.error : colors.charcoal}
            fill={liked ? colors.error : "transparent"}
            strokeWidth={1.85}
          />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Thêm nhanh ${name} vào giỏ`}
          onPress={() => onQuickAdd?.()}
          hitSlop={6}
          style={({ pressed }) => [styles.bagBtn, pressed && styles.bagPressed]}
        >
          <ShoppingBag size={15} color={colors.ivory} strokeWidth={1.9} />
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Chi tiết ${name}`}
        onPress={onPress}
        style={({ pressed }) => [styles.meta, pressed && styles.cardPressed]}
      >
        {editionTag ? (
          <Text numberOfLines={1} style={styles.editionLabel}>
            {editionTag}
          </Text>
        ) : null}

        <Text numberOfLines={2} style={styles.name}>
          {name}
        </Text>

        <Text style={styles.price}>{formatVnd(price)}</Text>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
  cardPressed: {
    opacity: 0.92,
  },
  mediaBox: {
    position: "relative",
    width: "100%",
  },
  swatchRing: {
    position: "absolute",
    top: 10,
    left: 10,
    width: 18,
    height: 18,
    borderRadius: radii.pill,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.92)",
  },
  swatchCore: {
    width: 8,
    height: 8,
    borderRadius: radii.pill,
  },
  heartBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: "rgba(250, 247, 242, 0.88)",
    alignItems: "center",
    justifyContent: "center",
  },
  bagBtn: {
    position: "absolute",
    bottom: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.charcoal,
    alignItems: "center",
    justifyContent: "center",
  },
  bagPressed: {
    opacity: 0.85,
  },
  meta: {
    paddingTop: spacing.sm + 2,
    paddingHorizontal: 2,
    gap: 3,
  },
  editionLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: colors.mocha,
  },
  name: {
    fontFamily: fontFamilies.sansRegular,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.2,
    color: colors.textPrimary,
  },
  price: {
    fontFamily: fontFamilies.sansSemiBold,
    fontSize: 14,
    color: colors.textPrimary,
    fontVariant: ["lining-nums", "tabular-nums"],
    marginTop: 1,
  },
});
