import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { Badge, BottomScrim, Button } from "@/components/ui";
import { SHOWCASE_IMAGES } from "@/ui-preview/showcaseImages";
import { colors, fontFamilies } from "@/theme";

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "space-between",
          paddingBottom: Math.max(insets.bottom, 16) + 12,
        }}
      >
        <View
          style={{
            width: "100%",
            height: 470,
            borderBottomLeftRadius: 32,
            borderBottomRightRadius: 32,
            overflow: "hidden",
            backgroundColor: colors.blush,
            position: "relative",
            justifyContent: "space-between",
          }}
        >
          <Image
            source={SHOWCASE_IMAGES.onboardingCover}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            contentPosition="top"
            transition={250}
          />
          <BottomScrim position="bottom" height="42%" maxOpacity={0.78} />

          <View
            style={{
              paddingTop: Math.max(insets.top, 14) + 8,
              paddingHorizontal: 20,
              alignItems: "flex-start",
            }}
          >
            <View
              style={{
                paddingHorizontal: 14,
                paddingVertical: 6,
                borderRadius: 9999,
                backgroundColor: "rgba(250, 247, 242, 0.88)",
              }}
            >
              <Text
                style={{
                  fontFamily: fontFamilies.sansSemiBold,
                  fontSize: 10,
                  letterSpacing: 1.1,
                  color: colors.charcoal,
                }}
              >
                1023 · 1201 EDITION
              </Text>
            </View>
          </View>

          <View style={{ paddingHorizontal: 20, paddingBottom: 20, gap: 4 }}>
            <Text
              style={{
                fontFamily: fontFamilies.sansSemiBold,
                fontSize: 11,
                letterSpacing: 1.8,
                color: colors.blush,
              }}
            >
              SNIDEL × ASA & RUKA · OFFICIAL STORE
            </Text>
            <Text
              style={{
                fontFamily: fontFamilies.displayBold,
                fontSize: 28,
                lineHeight: 34,
                color: colors.ivory,
              }}
            >
              ASA & RUKA Capsule
            </Text>
          </View>
        </View>

        <View
          style={{
            paddingHorizontal: 24,
            paddingTop: 24,
            gap: 18,
          }}
        >
          <View style={{ alignItems: "center", gap: 8 }}>
            <Badge label="CỬA HÀNG CHÍNH THỨC" tone="blush" />
            <Text className="text-center font-display text-[32px] leading-10 text-charcoal">
              Street × Formal
            </Text>
            <Text className="text-center font-sans text-sm leading-5 text-mocha">
              Khám phá bộ sưu tập 1023 · MY SELECT & 1201 · HOLIDAY EDITION cùng đại sứ ASA & RUKA.
            </Text>
          </View>

          <View style={{ gap: 10 }}>
            <Button
              label="Khám phá cửa hàng"
              fullWidth
              onPress={() => router.replace("/")}
            />
            <Button
              label="Đăng nhập / Đăng ký"
              variant="secondary"
              fullWidth
              onPress={() => router.push("/auth")}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
