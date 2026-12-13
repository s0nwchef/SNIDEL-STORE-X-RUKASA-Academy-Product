import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Image as ImageIcon, ShoppingBag, X, Zap } from "lucide-react-native";
import { Badge, Button, GarmentArtwork } from "@/components/ui";
import { formatVnd } from "@/lib/format";
import { SHOWCASE_PRODUCTS } from "@/ui-preview/showcaseData";
import { colors } from "@/theme";

export default function QrScannerScreen() {
  const router = useRouter();
  const [flashOn, setFlashOn] = useState(false);
  const scannedProduct = SHOWCASE_PRODUCTS[1];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.charcoal }} edges={["top"]}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingVertical: 10,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Đóng máy quét"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
          style={{
            width: 44,
            height: 44,
            borderRadius: 9999,
            backgroundColor: colors.ivory,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <X size={18} color={colors.charcoal} strokeWidth={2} />
        </Pressable>

        <Text className="mx-2 flex-1 text-center font-display text-sm text-ivory" numberOfLines={1}>
          Quét mã sản phẩm / Đơn hàng
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={flashOn ? "Tắt đèn flash" : "Bật đèn flash"}
          onPress={() => setFlashOn((prev) => !prev)}
          style={{
            width: 44,
            height: 44,
            borderRadius: 9999,
            backgroundColor: flashOn ? colors.blush : "rgba(250,247,242,0.16)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Zap
            size={18}
            color={flashOn ? colors.charcoal : colors.ivory}
            strokeWidth={1.8}
          />
        </Pressable>
      </View>

      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 28,
          gap: 18,
        }}
      >
        <View
          style={{
            width: 220,
            height: 220,
            borderRadius: 28,
            borderWidth: 2,
            borderColor: colors.ivory,
            backgroundColor: "rgba(250, 247, 242, 0.06)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View
            style={{
              width: 170,
              height: 2,
              backgroundColor: colors.blush,
            }}
          />
        </View>

        <Text className="text-center font-sans text-xs leading-5 text-greige">
          Đưa mã QR trên nhãn sản phẩm hoặc hóa đơn vào khung ngắm
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Chọn ảnh từ thư viện"
          onPress={() =>
            router.push({
              pathname: "/product/[slug]",
              params: { slug: scannedProduct.slug },
            })
          }
          style={{
            minHeight: 44,
            paddingHorizontal: 18,
            borderRadius: 9999,
            backgroundColor: "rgba(250, 247, 242, 0.16)",
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          <ImageIcon size={16} color={colors.ivory} />
          <Text className="font-sans text-xs text-ivory">Chọn ảnh từ thư viện</Text>
        </Pressable>
      </View>

      <View
        style={{
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          backgroundColor: colors.ivory,
          padding: 20,
          gap: 14,
        }}
      >
        <View
          style={{
            alignSelf: "center",
            width: 40,
            height: 4,
            borderRadius: 9999,
            backgroundColor: colors.greige,
          }}
        />

        <Badge label={scannedProduct.editDisplay} tone="blush" />

        <View className="flex-row items-center gap-3">
          <View style={{ width: 68 }}>
            <GarmentArtwork
              source={scannedProduct.image}
              tone={scannedProduct.artworkTone}
              aspectRatio={3 / 3.6}
              borderRadius={16}
              compact
            />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text className="font-display text-base text-charcoal">
              {scannedProduct.name}
            </Text>
            <Text className="font-display text-lg text-charcoal">
              {formatVnd(scannedProduct.basePrice)}
            </Text>
            <Text className="font-sans text-xs text-success">
              Còn hàng · Size S, M
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-3">
          <View style={{ flex: 1 }}>
            <Button
              label="Xem chi tiết sản phẩm"
              fullWidth
              onPress={() =>
                router.push({
                  pathname: "/product/[slug]",
                  params: { slug: scannedProduct.slug },
                })
              }
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Thêm nhanh vào giỏ"
            onPress={() => router.push("/(tabs)/cart")}
            style={{
              width: 48,
              height: 48,
              borderRadius: 9999,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: "#FFFFFF",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ShoppingBag size={18} color={colors.charcoal} />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
