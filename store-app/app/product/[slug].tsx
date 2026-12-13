import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Image } from "expo-image";
import { ArrowLeft, Check, Heart, ShoppingBag, Sparkles } from "lucide-react-native";
import {
  Badge,
  BottomScrim,
  Button,
  QuantityStepper,
  StateView,
  TopBar,
} from "@/components/ui";
import { useAuthStore } from "@/features/auth";
import {
  useAddCartItemMutation,
  useCartQuery,
  useGuestCartStore,
} from "@/features/cart";
import {
  formatEditDisplay,
  resolveProductGallery,
  useProductDetailQuery,
} from "@/features/catalog";
import { formatVnd } from "@/lib/format";
import { isApiError } from "@/types/problemDetail";
import { colors, fontFamilies } from "@/theme";

export default function ProductDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const productQuery = useProductDetailQuery(slug);
  const product = productQuery.data;

  const profile = useAuthStore((s) => s.profile);
  const cartQuery = useCartQuery(Boolean(profile));
  const addCartItemMutation = useAddCartItemMutation();
  const guestItems = useGuestCartStore((s) => s.items);
  const addGuestItem = useGuestCartStore((s) => s.addItem);

  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [liked, setLiked] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [cartFeedback, setCartFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const bagCount = profile
    ? (cartQuery.data?.totalQuantity ?? 0)
    : guestItems.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (!product) {
      return;
    }
    setActiveImageIndex(0);
    setQuantity(1);
    setCartFeedback(null);
    const firstInStock = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
    if (firstInStock) {
      setSelectedColor(firstInStock.colorName);
      setSelectedVariantId(firstInStock.id);
    }
  }, [product]);

  if (productQuery.isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
        <TopBar title="SNIDEL" leftMode="back" />
        <View style={{ flex: 1, justifyContent: "center", padding: 16 }}>
          <StateView kind="loading" title="Đang tải thông tin sản phẩm..." />
        </View>
      </SafeAreaView>
    );
  }

  if (productQuery.isError || !product) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
        <TopBar title="SNIDEL" leftMode="back" />
        <View style={{ flex: 1, justifyContent: "center", padding: 16 }}>
          <StateView
            kind="error"
            title="Không tìm thấy sản phẩm"
            message={
              isApiError(productQuery.error)
                ? productQuery.error.detail
                : "Sản phẩm không tồn tại hoặc máy chủ chưa phản hồi."
            }
            actionLabel="Thử lại"
            onAction={() => void productQuery.refetch()}
          />
        </View>
      </SafeAreaView>
    );
  }

  const gallery = resolveProductGallery(product.slug, product.images);
  const activeGalleryItem = gallery[activeImageIndex] ?? gallery[0];
  const isCutout = activeGalleryItem?.isCutout ?? false;

  const uniqueColors = Array.from(
    new Map(
      product.variants.map((v) => [
        v.colorName,
        { name: v.colorName, hex: v.colorHex ?? colors.beige },
      ]),
    ).values(),
  );

  const activeColor = selectedColor || uniqueColors[0]?.name || "";
  const variantsForColor = product.variants.filter((v) => v.colorName === activeColor);
  const activeVariant =
    variantsForColor.find((v) => v.id === selectedVariantId) ??
    variantsForColor.find((v) => v.stock > 0) ??
    variantsForColor[0] ??
    product.variants[0];

  const handleSelectColor = (colorName: string) => {
    setSelectedColor(colorName);
    const matching = product.variants.filter((v) => v.colorName === colorName);
    const nextVariant = matching.find((v) => v.stock > 0) ?? matching[0];
    if (nextVariant) {
      setSelectedVariantId(nextVariant.id);
      setQuantity(1);
    }
  };

  const editDisplay = formatEditDisplay(product.editionCode, product.editLabel);
  const displayPrice = activeVariant?.price ?? product.basePrice;
  const compareAtPrice = activeVariant?.compareAtPrice ?? null;
  const currentStock = activeVariant?.stock ?? 0;
  const outOfStock = currentStock <= 0;
  const maxQty = Math.max(1, Math.min(20, currentStock));

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 16 }}
      >
        <View
          style={{
            width: "100%",
            aspectRatio: 3 / 4,
            backgroundColor: isCutout ? colors.cream : colors.ivory,
            position: "relative",
            overflow: "hidden",
          }}
        >
          {activeGalleryItem ? (
            <Image
              source={activeGalleryItem.source}
              style={StyleSheet.absoluteFill}
              contentFit={isCutout ? "contain" : "cover"}
              contentPosition={isCutout ? "center" : "top"}
              cachePolicy="memory-disk"
              transition={200}
            />
          ) : null}
          {!isCutout ? <BottomScrim position="bottom" height="28%" maxOpacity={0.5} /> : null}

          <View
            style={{
              position: "absolute",
              top: Math.max(insets.top, 12) + 6,
              left: 16,
              right: 16,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Quay lại"
              onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
              style={styles.glassBtn}
            >
              <ArrowLeft size={20} color={colors.charcoal} strokeWidth={1.9} />
            </Pressable>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Yêu thích"
                onPress={() => setLiked((prev) => !prev)}
                style={styles.glassBtn}
              >
                <Heart
                  size={18}
                  color={liked ? colors.error : colors.charcoal}
                  fill={liked ? colors.error : "transparent"}
                />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Giỏ hàng"
                onPress={() => router.push("/(tabs)/cart")}
                style={styles.glassBtn}
              >
                <ShoppingBag size={18} color={colors.charcoal} strokeWidth={1.9} />
                {bagCount > 0 ? (
                  <View
                    style={{
                      position: "absolute",
                      top: 6,
                      right: 6,
                      minWidth: 16,
                      height: 16,
                      borderRadius: 9999,
                      backgroundColor: colors.charcoal,
                      alignItems: "center",
                      justifyContent: "center",
                      paddingHorizontal: 3,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: fontFamilies.sansSemiBold,
                        fontSize: 9,
                        color: colors.ivory,
                      }}
                    >
                      {bagCount > 99 ? "99+" : bagCount}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            </View>
          </View>

          {uniqueColors.length > 0 ? (
            <View
              style={{
                position: "absolute",
                right: 16,
                top: "34%",
                backgroundColor: "rgba(255, 255, 255, 0.92)",
                borderRadius: 9999,
                borderWidth: 1,
                borderColor: colors.border,
                padding: 6,
                gap: 8,
                alignItems: "center",
              }}
            >
              {uniqueColors.map((sw) => {
                const active = sw.name === activeColor;
                return (
                  <Pressable
                    key={sw.name}
                    accessibilityRole="button"
                    accessibilityLabel={`Chọn màu ${sw.name}`}
                    onPress={() => handleSelectColor(sw.name)}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 9999,
                      backgroundColor: sw.hex,
                      borderWidth: active ? 2 : 1,
                      borderColor: active ? colors.charcoal : colors.border,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {active ? (
                      <Check
                        size={13}
                        color={sw.hex.toUpperCase() === "#1F1B1A" ? colors.ivory : colors.charcoal}
                        strokeWidth={2.4}
                      />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          <View
            style={{
              position: "absolute",
              left: 16,
              right: 16,
              bottom: 16,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {editDisplay ? (
              <View
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 9999,
                  backgroundColor: "rgba(250, 247, 242, 0.9)",
                }}
              >
                <Text
                  style={{
                    fontFamily: fontFamilies.sansSemiBold,
                    fontSize: 11,
                    color: colors.charcoal,
                  }}
                >
                  {editDisplay}
                </Text>
              </View>
            ) : (
              <View />
            )}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Thử đồ AI"
              onPress={() => router.push("/ai-tryon")}
              style={{
                minHeight: 44,
                paddingHorizontal: 16,
                borderRadius: 9999,
                backgroundColor: "rgba(250, 247, 242, 0.94)",
                borderWidth: 1,
                borderColor: colors.border,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Sparkles size={15} color={colors.charcoal} strokeWidth={1.8} />
              <Text className="font-sans text-xs text-charcoal">Thử đồ AI</Text>
            </Pressable>
          </View>
        </View>

        {gallery.length > 1 ? (
          <View
            style={{
              flexDirection: "row",
              gap: 12,
              paddingHorizontal: 16,
              marginTop: 14,
              marginBottom: 18,
            }}
          >
            {gallery.map((item, idx) => {
              const active = idx === activeImageIndex;
              return (
                <Pressable
                  key={idx}
                  accessibilityRole="button"
                  accessibilityLabel={`Xem ảnh ${idx + 1} của ${product.name}`}
                  onPress={() => setActiveImageIndex(idx)}
                  style={{
                    width: 68,
                    height: 86,
                    borderRadius: 14,
                    overflow: "hidden",
                    borderWidth: active ? 2 : 1,
                    borderColor: active ? colors.charcoal : colors.border,
                    backgroundColor: colors.cream,
                  }}
                >
                  <Image
                    source={item.source}
                    style={{ width: "100%", height: "100%" }}
                    contentFit={item.isCutout ? "contain" : "cover"}
                    contentPosition={item.isCutout ? "center" : "top"}
                    cachePolicy="memory-disk"
                  />
                </Pressable>
              );
            })}
          </View>
        ) : null}

        <View style={{ paddingHorizontal: 16, gap: 6, marginTop: gallery.length > 1 ? 0 : 16, marginBottom: 18 }}>
          <View className="flex-row items-center gap-2">
            <Badge label={product.category.name} tone="blush" />
            {editDisplay ? <Badge label={editDisplay} tone="lavender" /> : null}
          </View>
          <Text className="font-display text-2xl text-charcoal">{product.name}</Text>
          <View className="flex-row items-center justify-between">
            <Text className="font-sans text-xs text-mocha">
              Màu: {activeColor} {activeVariant?.sku ? `· ${activeVariant.sku}` : ""}
            </Text>
            <Text
              className={`font-sans text-xs ${
                outOfStock ? "text-danger" : "text-success"
              }`}
            >
              {outOfStock ? "Hết hàng" : `Còn ${currentStock} sản phẩm`}
            </Text>
          </View>
        </View>

        <View
          style={{
            borderTopLeftRadius: 30,
            borderTopRightRadius: 30,
            borderTopWidth: 1,
            borderColor: colors.border,
            backgroundColor: "#FFFFFF",
            padding: 20,
            gap: 16,
          }}
        >
          <View className="flex-row items-center justify-between">
            <Text className="font-display text-lg text-charcoal">Kích cỡ</Text>
            <QuantityStepper
              value={Math.min(quantity, maxQty)}
              min={1}
              max={maxQty}
              onChange={setQuantity}
            />
          </View>

          <View className="flex-row flex-wrap gap-3">
            {variantsForColor.map((variant) => {
              const variantOut = variant.stock <= 0;
              const active = variant.id === activeVariant?.id && !variantOut;
              return (
                <Pressable
                  key={variant.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Kích cỡ ${variant.size}${variantOut ? ", hết hàng" : ""}`}
                  disabled={variantOut}
                  onPress={() => {
                    setSelectedVariantId(variant.id);
                    setQuantity(1);
                  }}
                  style={{
                    minWidth: 96,
                    flex: 1,
                    minHeight: 52,
                    borderRadius: 15,
                    borderWidth: 1,
                    borderColor: active ? colors.charcoal : colors.border,
                    backgroundColor: variantOut
                      ? colors.beige
                      : active
                        ? colors.blush
                        : colors.ivory,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: variantOut ? 0.65 : 1,
                    paddingHorizontal: 12,
                  }}
                >
                  <Text className="font-display text-base text-charcoal">
                    {variant.size}
                  </Text>
                  <Text className="font-sans text-[10px] text-mocha">
                    {variantOut ? "× Hết hàng" : `Còn ${variant.stock}`}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View
            style={{
              backgroundColor: colors.cream,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 14,
              gap: 6,
            }}
          >
            {product.description ? (
              <Text className="font-sans text-xs leading-5 text-charcoal">
                {product.description}
              </Text>
            ) : null}
            {product.stylingNote ? (
              <Text className="font-sans text-xs leading-5 text-mocha">
                Gợi ý phối đồ: {product.stylingNote}
              </Text>
            ) : null}
            <Text className="font-sans text-xs text-success">
              Miễn phí vận chuyển cho đơn từ 2.000.000 ₫
            </Text>
          </View>

          {cartFeedback ? (
            <View
              style={{
                borderRadius: 14,
                backgroundColor:
                  cartFeedback.kind === "success" ? "#EDF7F1" : "#FDF2F3",
                borderWidth: 1,
                borderColor:
                  cartFeedback.kind === "success" ? colors.success : colors.error,
                padding: 12,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <Text
                className={`flex-1 font-sans text-xs ${
                  cartFeedback.kind === "success" ? "text-success" : "text-danger"
                }`}
              >
                {cartFeedback.text}
              </Text>
              {cartFeedback.kind === "success" ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Xem giỏ hàng"
                  onPress={() => router.push("/(tabs)/cart")}
                  style={{ minHeight: 32, justifyContent: "center" }}
                >
                  <Text className="font-sans text-xs text-charcoal underline">
                    Xem giỏ
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          <View className="flex-row items-center justify-between gap-3">
            <View>
              <Text className="font-sans text-xs text-mocha">Tổng cộng</Text>
              <Text className="font-display text-xl text-charcoal">
                {formatVnd(displayPrice * quantity)}
              </Text>
              {compareAtPrice ? (
                <Text className="font-sans text-xs text-mocha line-through">
                  {formatVnd(compareAtPrice * quantity)}
                </Text>
              ) : null}
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label={outOfStock ? "Hết hàng" : "Thêm vào giỏ hàng"}
                fullWidth
                disabled={outOfStock || !activeVariant}
                loading={addCartItemMutation.isPending}
                onPress={async () => {
                  if (!activeVariant) return;
                  setCartFeedback(null);
                  if (profile) {
                    try {
                      await addCartItemMutation.mutateAsync({
                        variantId: activeVariant.id,
                        quantity,
                      });
                      setCartFeedback({
                        kind: "success",
                        text: `Đã thêm ${product.name} (${activeVariant.size}) vào giỏ hàng.`,
                      });
                    } catch (error) {
                      setCartFeedback({
                        kind: "error",
                        text: isApiError(error)
                          ? error.detail
                          : "Không thể thêm vào giỏ hàng. Vui lòng thử lại.",
                      });
                    }
                  } else {
                    const firstRealUrl =
                      product.images.find(
                        (img) => !img.imageUrl.startsWith("https://snidel.com/assets/"),
                      )?.imageUrl ?? null;
                    addGuestItem({
                      variantId: activeVariant.id,
                      productId: product.id,
                      productName: product.name,
                      productSlug: product.slug,
                      sku: activeVariant.sku,
                      colorName: activeVariant.colorName,
                      colorHex: activeVariant.colorHex,
                      size: activeVariant.size,
                      imageUrl: firstRealUrl,
                      unitPrice: activeVariant.price,
                      quantity,
                      availableStock: activeVariant.stock,
                    });
                    setCartFeedback({
                      kind: "success",
                      text: `Đã thêm ${product.name} (${activeVariant.size}) vào giỏ hàng.`,
                    });
                  }
                }}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  glassBtn: {
    width: 44,
    height: 44,
    borderRadius: 9999,
    backgroundColor: "rgba(250, 247, 242, 0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
});
