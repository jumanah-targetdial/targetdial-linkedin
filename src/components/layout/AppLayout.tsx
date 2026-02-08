'use client';

import React, { useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { useAppStore } from '@/store';
import { cn } from '@/lib/utils';

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { sidebarOpen, setLinkedInAuth } = useAppStore();

  // Fetch LinkedIn auth state on mount
  useEffect(() => {
    const fetchLinkedInAuth = async () => {
      try {
        const response = await fetch('/api/settings?key=linkedin_auth');
        if (response.ok) {
          const data = await response.json();
          if (data && data.isConnected) {
            setLinkedInAuth({
              isConnected: true,
              accessToken: data.accessToken,
              refreshToken: data.refreshToken,
              expiresAt: data.expiresAt,
              profileId: data.profileId,
              profileName: data.profileName,
            });
          }
        }
      } catch (error) {
        console.error('Error fetching LinkedIn auth:', error);
      }
    };

    fetchLinkedInAuth();
  }, [setLinkedInAuth]);

  return (
    <div className="min-h-screen">
      <Sidebar />
      <main
        className={cn(
          'min-h-screen transition-all duration-300',
          sidebarOpen ? 'lg:pl-64' : 'lg:pl-20'
        )}
      >
        {children}
      </main>
    </div>
  );
}
