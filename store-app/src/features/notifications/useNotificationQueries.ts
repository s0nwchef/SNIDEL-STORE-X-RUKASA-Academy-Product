import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationApi } from "./notificationApi";

export const NOTIFICATION_QUERY_KEYS = {
  list: ["notifications", "list"] as const,
};

export function useNotificationsQuery(enabled: boolean) {
  return useQuery({
    queryKey: NOTIFICATION_QUERY_KEYS.list,
    queryFn: () => notificationApi.listNotifications(0, 30),
    enabled,
  });
}

export function useMarkNotificationReadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (notificationId: number) => notificationApi.markRead(notificationId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS.list });
    },
  });
}

export function useMarkAllNotificationsReadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationApi.markAllRead(),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS.list });
    },
  });
}
