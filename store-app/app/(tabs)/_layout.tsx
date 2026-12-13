import React from "react";
import { Pressable, Text, View } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { Package, ShoppingBag, ShoppingCart, User } from "lucide-react-native";
import { colors, fontFamilies, radii } from "@/theme";

type TabBarFn = NonNullable<React.ComponentProps<typeof Tabs>["tabBar"]>;
type TabBarProps = Parameters<TabBarFn>[0];

const TAB_CONFIG = {
  index: { icon: ShoppingBag, href: "/(tabs)" as const },
  cart: { icon: ShoppingCart, href: "/(tabs)/cart" as const },
  orders: { icon: Package, href: "/(tabs)/orders" as const },
  profile: { icon: User, href: "/(tabs)/profile" as const },
};

function FloatingTabBar({ state, descriptors }: TabBarProps) {
  const router = useRouter();

  return (
    <View
      style={{
        backgroundColor: colors.background,
        paddingHorizontal: 16,
        paddingTop: 6,
        paddingBottom: 14,
      }}
    >
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: "row",
          backgroundColor: colors.charcoal,
          borderRadius: radii.pill,
          paddingVertical: 8,
          paddingHorizontal: 8,
          minHeight: 64,
          alignItems: "center",
          justifyContent: "space-around",
          elevation: 6,
          shadowColor: colors.charcoal,
          shadowOpacity: 0.16,
          shadowOffset: { width: 0, height: 6 },
          shadowRadius: 14,
        }}
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = options.title ?? route.name;
          const focused = state.index === index;
          const tabMeta =
            TAB_CONFIG[route.name as keyof typeof TAB_CONFIG] ?? TAB_CONFIG.index;
          const IconComponent = tabMeta.icon;

          const onPress = () => {
            if (!focused) {
              router.navigate(tabMeta.href);
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              onPress={onPress}
              style={{
                flex: 1,
                minHeight: 48,
                borderRadius: radii.pill,
                backgroundColor: focused ? "rgba(235, 200, 207, 0.16)" : "transparent",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
                paddingVertical: 4,
              }}
            >
              <IconComponent
                size={19}
                color={focused ? colors.blush : colors.greige}
                strokeWidth={1.85}
              />
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: fontFamilies.sansMedium,
                  fontSize: 11,
                  lineHeight: 14,
                  color: focused ? colors.blush : colors.greige,
                }}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" options={{ title: "Cửa hàng" }} />
      <Tabs.Screen name="cart" options={{ title: "Giỏ hàng" }} />
      <Tabs.Screen name="orders" options={{ title: "Đơn hàng" }} />
      <Tabs.Screen name="profile" options={{ title: "Hồ sơ" }} />
    </Tabs>
  );
}
