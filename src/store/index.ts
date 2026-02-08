import { create } from 'zustand';
import { Post, TrendingTopic, LinkedInAuthState, AnalyticsData } from '@/types';

interface AppState {
  // Posts
  posts: Post[];
  selectedPost: Post | null;
  isLoadingPosts: boolean;
  setPosts: (posts: Post[]) => void;
  setSelectedPost: (post: Post | null) => void;
  addPost: (post: Post) => void;
  updatePost: (id: string, updates: Partial<Post>) => void;
  removePost: (id: string) => void;
  setLoadingPosts: (loading: boolean) => void;

  // Trending Topics
  trendingTopics: TrendingTopic[];
  isLoadingTopics: boolean;
  setTrendingTopics: (topics: TrendingTopic[]) => void;
  setLoadingTopics: (loading: boolean) => void;

  // LinkedIn Auth
  linkedInAuth: LinkedInAuthState;
  setLinkedInAuth: (auth: Partial<LinkedInAuthState>) => void;

  // Analytics
  analytics: AnalyticsData | null;
  isLoadingAnalytics: boolean;
  setAnalytics: (analytics: AnalyticsData) => void;
  setLoadingAnalytics: (loading: boolean) => void;

  // UI State
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // Notifications
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}

export const useAppStore = create<AppState>((set) => ({
  // Posts
  posts: [],
  selectedPost: null,
  isLoadingPosts: false,
  setPosts: (posts) => set({ posts }),
  setSelectedPost: (post) => set({ selectedPost: post }),
  addPost: (post) => set((state) => ({ posts: [post, ...state.posts] })),
  updatePost: (id, updates) =>
    set((state) => ({
      posts: state.posts.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      selectedPost:
        state.selectedPost?.id === id
          ? { ...state.selectedPost, ...updates }
          : state.selectedPost,
    })),
  removePost: (id) =>
    set((state) => ({
      posts: state.posts.filter((p) => p.id !== id),
      selectedPost: state.selectedPost?.id === id ? null : state.selectedPost,
    })),
  setLoadingPosts: (loading) => set({ isLoadingPosts: loading }),

  // Trending Topics
  trendingTopics: [],
  isLoadingTopics: false,
  setTrendingTopics: (topics) => set({ trendingTopics: topics }),
  setLoadingTopics: (loading) => set({ isLoadingTopics: loading }),

  // LinkedIn Auth
  linkedInAuth: {
    isConnected: false,
    accessToken: null,
    refreshToken: null,
    expiresAt: null,
    profileId: null,
    profileName: null,
  },
  setLinkedInAuth: (auth) =>
    set((state) => ({ linkedInAuth: { ...state.linkedInAuth, ...auth } })),

  // Analytics
  analytics: null,
  isLoadingAnalytics: false,
  setAnalytics: (analytics) => set({ analytics }),
  setLoadingAnalytics: (loading) => set({ isLoadingAnalytics: loading }),

  // UI State
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  // Notifications
  notifications: [],
  addNotification: (notification) =>
    set((state) => ({
      notifications: [
        ...state.notifications,
        { ...notification, id: Math.random().toString(36).slice(2) },
      ],
    })),
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),
}));
