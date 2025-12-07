import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect } from 'react';
import api from '@/lib/api';
import { Notification } from '@/types';

export const useNotifications = () => {
  const queryClient = useQueryClient();

  // Fetch notifications
  const {
    data: notificationsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const response = await api.notification.getNotifications();
      return (response.data as Notification[]) || [];
    },
    refetchInterval: 30000, // Refetch every 30 seconds
    staleTime: 10000, // Data is fresh for 10 seconds
  });

  // Fetch unread count
  const { data: unreadCountData } = useQuery({
    queryKey: ['notifications', 'unreadCount'],
    queryFn: async () => {
      const response = await api.notification.getUnreadCount();
      return response.data.unreadCount || 0;
    },
    refetchInterval: 15000, // Refetch every 15 seconds
    staleTime: 5000,
  });

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: (notificationId: number) =>
      api.notification.markAsRead(notificationId),
    onSuccess: () => {
      // Invalidate queries to refetch
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unreadCount'] });
    },
  });

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: () => api.notification.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unreadCount'] });
    },
  });

  // Delete notification mutation
  const deleteNotificationMutation = useMutation({
    mutationFn: (notificationId: number) =>
      api.notification.deleteNotification(notificationId),
    onMutate: async (notificationId: number) => {
      // Cancel outgoing refetches to prevent overwriting optimistic update
      await queryClient.cancelQueries({ queryKey: ['notifications'] });
      await queryClient.cancelQueries({ queryKey: ['notifications', 'unreadCount'] });
      
      // Snapshot previous data
      const previousNotifications = queryClient.getQueryData(['notifications']);
      const previousUnreadCount = queryClient.getQueryData(['notifications', 'unreadCount']);
      
      // Optimistically update the cache by removing the notification
      queryClient.setQueryData(['notifications'], (old: Notification[] | undefined) => {
        if (!old) return [];
        const filtered = old.filter(n => {
          const nId = n.notification_id ?? n.id;
          return nId !== notificationId;
        });
        return filtered;
      });
      
      // Also update unread count if the deleted notification was unread
      queryClient.setQueryData(['notifications', 'unreadCount'], (old: number | undefined) => {
        const notifications = queryClient.getQueryData(['notifications']);
        const wasUnread = (notifications as any)?.find((n: Notification) => {
          const nId = n.notification_id ?? n.id;
          return nId === notificationId && !n.read;
        });
        return wasUnread ? Math.max(0, (old || 0) - 1) : (old || 0);
      });
      
      return { previousNotifications, previousUnreadCount };
    },
    onSuccess: (_, notificationId) => {
      // Data is already updated optimistically, just ensure consistency
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unreadCount'] });
    },
    onError: (err, notificationId, context: any) => {
      // Revert to previous data on error
      if (context?.previousNotifications) {
        queryClient.setQueryData(['notifications'], context.previousNotifications);
      }
      if (context?.previousUnreadCount !== undefined) {
        queryClient.setQueryData(['notifications', 'unreadCount'], context.previousUnreadCount);
      }
    },
  });

  // Handlers
  const markAsRead = useCallback(
    (notificationId: number) => {
      markAsReadMutation.mutate(notificationId);
    },
    [markAsReadMutation]
  );

  const markAllAsRead = useCallback(() => {
    markAllAsReadMutation.mutate();
  }, [markAllAsReadMutation]);

  const deleteNotification = useCallback(
    (notificationId: number) => {
      deleteNotificationMutation.mutate(notificationId);
    },
    [deleteNotificationMutation]
  );

  const notifications = notificationsData || [];
  const unreadCount = unreadCountData || 0;
  const unreadNotifications = notifications.filter(n => !n.read);

  return {
    notifications,
    unreadNotifications,
    unreadCount,
    isLoading,
    error,
    refetch,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    isMarkingAsRead: markAsReadMutation.isPending,
    isMarkingAllAsRead: markAllAsReadMutation.isPending,
    isDeleting: deleteNotificationMutation.isPending,
  };
};
