import { apiClient } from "@/lib/apiClient";
import type { NotificationItem } from "@/types/api";
import type { PageResponse } from "@/types/pagination";

export const notificationApi = {
  listNotifications: (page = 0, size = 20) =>
    apiClient.get<PageResponse<NotificationItem>>(
      `/api/v1/notifications?page=${page}&size=${size}`,
    ),

  markRead: (notificationId: number) =>
    apiClient.patch<void>(`/api/v1/notifications/${notificationId}/read`, {}),

  markAllRead: () =>
    apiClient.patch<void>("/api/v1/notifications/read-all", {}),
};
