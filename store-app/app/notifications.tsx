import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { CheckCircle2, Package } from "lucide-react-native";
import { StateView, TopBar } from "@/components/ui";
import { useAuthStore } from "@/features/auth";
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from "@/features/notifications";
import { formatDateTimeVN, formatDateVN } from "@/lib/format";
import type { NotificationItem } from "@/types/api";
import { isApiError } from "@/types/problemDetail";
import { colors } from "@/theme";

export default function NotificationsScreen() {
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const notificationsQuery = useNotificationsQuery(Boolean(profile));
  const markReadMutation = useMarkNotificationReadMutation();
  const markAllMutation = useMarkAllNotificationsReadMutation();

  const items = notificationsQuery.data?.items ?? [];
  const todayStr = formatDateVN(new Date().toISOString());
  const today = items.filter((n) => formatDateVN(n.createdAt) === todayStr);
  const earlier = items.filter((n) => formatDateVN(n.createdAt) !== todayStr);

  const handleOpenNotification = (item: NotificationItem) => {
    if (!item.isRead) {
      void markReadMutation.mutateAsync(item.id).catch(() => {
        // Bỏ qua lỗi mạng nhẹ khi đánh dấu đã đọc để không chặn chuyển màn hình.
      });
    }
    if (item.referenceCode) {
      router.push({
        pathname: "/order/[code]",
        params: { code: item.referenceCode },
      });
    }
  };

  const renderGroup = (title: string, list: NotificationItem[]) => {
    if (list.length === 0) return null;
    return (
      <View style={{ gap: 10 }}>
        <Text className="font-display text-base text-charcoal">{title}</Text>
        {list.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={item.title}
            onPress={() => handleOpenNotification(item)}
            style={{
              borderRadius: 20,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: !item.isRead ? "#FFFFFF" : colors.cream,
              padding: 14,
              flexDirection: "row",
              alignItems: "flex-start",
              gap: 12,
            }}
          >
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 9999,
                backgroundColor: !item.isRead ? colors.blush : colors.beige,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {item.type.startsWith("PAYMENT") ? (
                <CheckCircle2 size={18} color={colors.charcoal} strokeWidth={1.8} />
              ) : (
                <Package size={18} color={colors.charcoal} strokeWidth={1.8} />
              )}
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <View className="flex-row items-center justify-between gap-2">
                <Text className="flex-1 font-sans text-sm text-charcoal">
                  {item.title}
                </Text>
                {!item.isRead ? (
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 9999,
                      backgroundColor: colors.blush,
                    }}
                  />
                ) : null}
              </View>
              <Text className="font-sans text-xs leading-5 text-mocha">
                {item.body}
              </Text>
              <Text className="font-sans text-[11px] text-mocha">
                {formatDateTimeVN(item.createdAt)}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <TopBar
        title="Thông báo"
        leftMode="back"
        rightSlot={
          profile && items.some((n) => !n.isRead) ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Đọc tất cả thông báo"
              disabled={markAllMutation.isPending}
              onPress={() => void markAllMutation.mutateAsync()}
              style={{ minHeight: 44, justifyContent: "center" }}
            >
              <Text className="font-sans text-xs text-mocha underline">Đọc tất cả</Text>
            </Pressable>
          ) : undefined
        }
      />

      {!profile ? (
        <View style={{ flex: 1, justifyContent: "center", padding: 16 }}>
          <StateView
            kind="empty"
            title="Vui lòng đăng nhập"
            message="Đăng nhập để theo dõi thông báo trạng thái đơn hàng và thanh toán của bạn."
            actionLabel="Đăng nhập"
            onAction={() => router.push("/auth")}
          />
        </View>
      ) : notificationsQuery.isLoading ? (
        <View style={{ flex: 1, justifyContent: "center", padding: 16 }}>
          <StateView kind="loading" title="Đang tải thông báo..." />
        </View>
      ) : notificationsQuery.isError ? (
        <View style={{ flex: 1, justifyContent: "center", padding: 16 }}>
          <StateView
            kind="error"
            title="Không tải được thông báo"
            message={
              isApiError(notificationsQuery.error)
                ? notificationsQuery.error.detail
                : "Không thể kết nối máy chủ. Vui lòng thử lại."
            }
            actionLabel="Thử lại"
            onAction={() => void notificationsQuery.refetch()}
          />
        </View>
      ) : items.length === 0 ? (
        <View style={{ flex: 1, justifyContent: "center", padding: 16 }}>
          <StateView
            kind="empty"
            title="Chưa có thông báo nào"
            message="Thông báo xác nhận đơn, vận chuyển và thanh toán sẽ hiển thị tại đây."
          />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 18 }}
        >
          {renderGroup("Hôm nay", today)}
          {renderGroup("Trước đó", earlier)}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
