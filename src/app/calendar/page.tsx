'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
} from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  parseISO,
} from 'date-fns';
import { formatScheduledTime } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Post } from '@/types';
import { getStatusLabel, truncateText } from '@/lib/utils';
import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  draft: 'bg-gray-500',
  pending_review: 'bg-yellow-500',
  approved: 'bg-blue-500',
  scheduled: 'bg-purple-500',
  published: 'bg-green-500',
  failed: 'bg-red-500',
};

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts');
      const data = await response.json();
      setPosts(data);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  // Convert a date to EST timezone string for comparison
  const getDateInEST = (date: Date | string): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-US', { timeZone: 'America/New_York' });
  };

  const getPostsForDate = (date: Date) => {
    const targetDateEST = getDateInEST(date);

    return posts.filter((post) => {
      const postDateStr = post.scheduled_at || post.published_at || post.created_at;
      const postDateEST = getDateInEST(postDateStr);
      return postDateEST === targetDateEST;
    });
  };

  const renderCalendar = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;

    // Header row
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const currentDay = day;
        const dayPosts = getPostsForDate(currentDay);
        const isCurrentMonth = isSameMonth(currentDay, monthStart);
        const isToday = isSameDay(currentDay, new Date());
        const isSelected = selectedDate && isSameDay(currentDay, selectedDate);

        days.push(
          <motion.div
            key={currentDay.toString()}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={cn(
              'min-h-[120px] p-2 border border-border/50 cursor-pointer transition-all',
              !isCurrentMonth && 'bg-secondary/20 opacity-50',
              isToday && 'bg-primary/10 border-primary/30',
              isSelected && 'ring-2 ring-primary',
              'hover:bg-secondary/50'
            )}
            onClick={() => setSelectedDate(currentDay)}
          >
            <div className="flex items-center justify-between mb-2">
              <span
                className={cn(
                  'text-sm font-medium',
                  !isCurrentMonth && 'text-muted-foreground',
                  isToday && 'text-primary font-bold'
                )}
              >
                {format(currentDay, 'd')}
              </span>
              {dayPosts.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {dayPosts.length}
                </Badge>
              )}
            </div>

            <div className="space-y-1">
              {dayPosts.slice(0, 2).map((post) => (
                <Link
                  key={post.id}
                  href={`/posts/${post.id}`}
                  className="block"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div
                    className={cn(
                      'text-xs p-1 rounded truncate',
                      'bg-card border border-border hover:border-primary/50'
                    )}
                  >
                    <div className="flex items-center gap-1">
                      <span
                        className={cn(
                          'w-2 h-2 rounded-full flex-shrink-0',
                          statusColors[post.status]
                        )}
                      />
                      <span className="truncate">{truncateText(post.title, 20)}</span>
                    </div>
                  </div>
                </Link>
              ))}
              {dayPosts.length > 2 && (
                <span className="text-xs text-muted-foreground">
                  +{dayPosts.length - 2} more
                </span>
              )}
            </div>
          </motion.div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div key={day.toString()} className="grid grid-cols-7">
          {days}
        </div>
      );
      days = [];
    }

    return (
      <div className="space-y-0">
        {/* Day names header */}
        <div className="grid grid-cols-7 border-b border-border">
          {dayNames.map((name) => (
            <div
              key={name}
              className="p-3 text-center text-sm font-medium text-muted-foreground"
            >
              {name}
            </div>
          ))}
        </div>
        {rows}
      </div>
    );
  };

  const selectedDatePosts = selectedDate ? getPostsForDate(selectedDate) : [];

  return (
    <AppLayout>
      <Header
        title="Content Calendar"
        description="Plan and schedule your LinkedIn posts (EST timezone)"
      />

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5 text-primary" />
                    {format(currentMonth, 'MMMM yyyy')}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">
                    Current time: {new Date().toLocaleString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true,
                      timeZone: 'America/New_York',
                    })} EST
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentMonth(new Date())}
                  >
                    Today
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {loading ? (
                  <div className="p-6">
                    <Skeleton className="h-[600px] w-full" />
                  </div>
                ) : (
                  renderCalendar()
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link href="/posts/new">
                  <Button className="w-full gap-2" variant="gradient">
                    <Plus className="h-4 w-4" />
                    Create Post
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Selected Date Posts */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  {selectedDate
                    ? format(selectedDate, 'MMMM d, yyyy')
                    : 'Select a Date'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedDate ? (
                  selectedDatePosts.length > 0 ? (
                    <div className="space-y-3">
                      {selectedDatePosts.map((post) => (
                        <Link key={post.id} href={`/posts/${post.id}`}>
                          <div className="p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className={cn(
                                    'w-2 h-2 rounded-full',
                                    statusColors[post.status]
                                  )}
                                />
                                <Badge variant="outline" className="text-xs">
                                  {getStatusLabel(post.status)}
                                </Badge>
                              </div>
                              {post.scheduled_at && (
                                <span className="text-xs text-muted-foreground">
                                  {new Date(post.scheduled_at).toLocaleTimeString('en-US', {
                                    hour: 'numeric',
                                    minute: '2-digit',
                                    hour12: true,
                                    timeZone: 'America/New_York',
                                  })} EST
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-medium line-clamp-2">
                              {post.title}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No posts for this date
                    </p>
                  )
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Click on a date to see posts
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Status Legend */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Status Legend</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {Object.entries(statusColors).map(([status, color]) => (
                  <div key={status} className="flex items-center gap-2">
                    <span className={cn('w-3 h-3 rounded-full', color)} />
                    <span className="text-sm text-muted-foreground capitalize">
                      {status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
