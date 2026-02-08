import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
  read: boolean;
  createdAt: string;
  postId?: string;
}

interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'read' | 'createdAt'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

export const useNotifications = create<NotificationsState>()(
  persist(
    (set, get) => ({
      notifications: [],
      unreadCount: 0,

      addNotification: (notification) => {
        const newNotification: Notification = {
          ...notification,
          id: Math.random().toString(36).slice(2),
          read: false,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          notifications: [newNotification, ...state.notifications].slice(0, 50), // Keep last 50
          unreadCount: state.unreadCount + 1,
        }));
      },

      markAsRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
          unreadCount: Math.max(0, state.unreadCount - 1),
        }));
      },

      markAllAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
          unreadCount: 0,
        }));
      },

      removeNotification: (id) => {
        set((state) => {
          const notification = state.notifications.find((n) => n.id === id);
          return {
            notifications: state.notifications.filter((n) => n.id !== id),
            unreadCount: notification && !notification.read
              ? Math.max(0, state.unreadCount - 1)
              : state.unreadCount,
          };
        });
      },

      clearAll: () => {
        set({ notifications: [], unreadCount: 0 });
      },
    }),
    {
      name: 'targetdial-notifications',
    }
  )
);

// Helper function to create common notifications
export const notifyPostPublished = (title: string, postId?: string) => {
  useNotifications.getState().addNotification({
    type: 'success',
    title: 'Post Published Successfully',
    message: `"${title}" is now live on LinkedIn`,
    postId,
  });
};

export const notifyPostScheduled = (title: string, scheduledFor: string) => {
  useNotifications.getState().addNotification({
    type: 'info',
    title: 'Post Scheduled',
    message: `"${title}" scheduled for ${scheduledFor}`,
  });
};

export const notifyPendingReview = (count: number) => {
  useNotifications.getState().addNotification({
    type: 'warning',
    title: 'Posts Pending Review',
    message: `${count} post${count > 1 ? 's' : ''} awaiting your approval`,
  });
};

export const notifyPostFailed = (title: string, error: string) => {
  useNotifications.getState().addNotification({
    type: 'error',
    title: 'Post Failed',
    message: `"${title}" failed to publish: ${error}`,
  });
};

export const notifyEngagement = (postTitle: string, metric: string, count: number) => {
  useNotifications.getState().addNotification({
    type: 'success',
    title: 'Engagement Milestone',
    message: `"${postTitle}" reached ${count}+ ${metric}!`,
  });
};
