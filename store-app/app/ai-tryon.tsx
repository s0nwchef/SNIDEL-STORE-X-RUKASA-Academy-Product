import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { QrCode, SlidersHorizontal, Upload } from "lucide-react-native";
import { Badge, Button, GarmentArtwork, TopBar } from "@/components/ui";
import { formatVnd } from "@/lib/format";
import { SHOWCASE_PRODUCTS } from "@/ui-preview/showcaseData";
import { SHOWCASE_IMAGES } from "@/ui-preview/showcaseImages";
import { colors } from "@/theme";

export default function AiTryOnScreen() {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(SHOWCASE_PRODUCTS[1].id);
  const [mode, setMode] = useState<"after" | "before">("after");

  const activeProduct =
    SHOWCASE_PRODUCTS.find((p) => p.id === selectedId) ?? SHOWCASE_PRODUCTS[1];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <TopBar
        title="Phòng thử đồ AI"
        leftMode="back"
        rightSlot={<Badge label="Mở rộng" tone="lavender" />}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24, gap: 16 }}
      >
        <View
          style={{
            marginHorizontal: 12,
            borderRadius: 28,
            backgroundColor: colors.lavender,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 10,
            gap: 12,
          }}
        >
          <View className="flex-row items-center justify-between">
            <Badge
              label={mode === "after" ? "Sau khi thử trang phục" : "Ảnh gốc của bạn"}
              tone="cream"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Quét mã QR trang phục"
              onPress={() => router.push("/qr-scanner")}
              style={{
                width: 44,
                height: 44,
                borderRadius: 9999,
                backgroundColor: "#FFFFFF",
                borderWidth: 1,
                borderColor: colors.border,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <QrCode size={18} color={colors.charcoal} strokeWidth={1.8} />
            </Pressable>
          </View>

          <GarmentArtwork
            source={mode === "after" ? activeProduct.image : SHOWCASE_IMAGES.tryonOriginal}
            tone={mode === "after" ? activeProduct.artworkTone : "ivory"}
            tag={mode === "after" ? activeProduct.name : "Chế độ ảnh gốc"}
            subtitle={mode === "after" ? "AI VIRTUAL TRY-ON" : "ORIGINAL PORTRAIT"}
            aspectRatio={3 / 4.1}
            borderRadius={22}
          />

          <View className="flex-row items-center justify-between gap-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chuyển đổi ảnh gốc và sau khi thử"
              onPress={() => setMode((prev) => (prev === "after" ? "before" : "after"))}
              style={{
                flex: 1,
                minHeight: 44,
                borderRadius: 9999,
                backgroundColor: "#FFFFFF",
                borderWidth: 1,
                borderColor: colors.border,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <SlidersHorizontal size={15} color={colors.charcoal} />
              <Text className="font-sans text-xs text-charcoal">
                Ảnh gốc | Sau khi thử
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tải ảnh của bạn lên"
              onPress={() => setMode("after")}
              style={{
                minHeight: 44,
                paddingHorizontal: 16,
                borderRadius: 9999,
                backgroundColor: colors.charcoal,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Upload size={15} color={colors.ivory} />
              <Text className="font-sans text-xs text-ivory">Tải ảnh lên</Text>
            </Pressable>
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
            gap: 14,
          }}
        >
          <Text className="font-display text-base text-charcoal">
            Chọn trang phục SNIDEL để thử
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10 }}
          >
            {SHOWCASE_PRODUCTS.slice(0, 3).map((item) => {
              const active = item.id === activeProduct.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Thử ${item.name}`}
                  onPress={() => setSelectedId(item.id)}
                  style={{
                    width: 112,
                    borderRadius: 20,
                    borderWidth: active ? 1.5 : 1,
                    borderColor: active ? colors.charcoal : colors.border,
                    backgroundColor: colors.cream,
                    padding: 8,
                    gap: 6,
                  }}
                >
                  <GarmentArtwork
                    source={item.image}
                    tone={item.artworkTone}
                    aspectRatio={3 / 3.4}
                    borderRadius={14}
                  />
                  <Text className="font-sans text-[11px] text-charcoal" numberOfLines={2}>
                    {item.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View className="flex-row items-center justify-between gap-3">
            <View>
              <Text className="font-sans text-xs text-mocha">{activeProduct.name}</Text>
              <Text className="font-display text-xl text-charcoal">
                {formatVnd(activeProduct.basePrice)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label="Thêm vào giỏ hàng"
                fullWidth
                onPress={() => router.push("/(tabs)/cart")}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
