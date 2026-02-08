'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  RefreshCw,
  Sparkles,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toaster';
import { TrendingTopic } from '@/types';
import { getCategoryColor, getCategoryLabel } from '@/lib/utils';
import { cn } from '@/lib/utils';

export default function TrendingPage() {
  const [topics, setTopics] = useState<TrendingTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      const response = await fetch('/api/trends');
      const data = await response.json();
      setTopics(data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch trending topics',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const response = await fetch('/api/trends', { method: 'POST' });
      const data = await response.json();
      setTopics(data);
      toast({
        title: 'Topics refreshed!',
        description: 'New trending topics have been fetched.',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Refresh failed',
        variant: 'destructive',
      });
    } finally {
      setRefreshing(false);
    }
  };

  const groupedTopics = topics.reduce((acc, topic) => {
    const category = topic.category;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(topic);
    return acc;
  }, {} as Record<string, TrendingTopic[]>);

  return (
    <AppLayout>
      <Header
        title="Trending Topics"
        description="AI-curated topics for your next LinkedIn post"
      />

      <div className="p-6 space-y-6">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <p className="text-muted-foreground">
            Discover trending topics in Voice AI, Agentic AI, and business automation
          </p>
          <Button
            variant="outline"
            className="gap-2"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh Topics
          </Button>
        </div>

        {/* All Topics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              All Trending Topics
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <div key={i} className="flex items-center gap-4 p-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-3/4 mb-2" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                    <Skeleton className="h-8 w-24" />
                  </div>
                ))}
              </div>
            ) : topics.length > 0 ? (
              <div className="space-y-2">
                {topics.map((topic, index) => (
                  <motion.div
                    key={topic.id || index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link
                      href={`/posts/new?topic=${encodeURIComponent(topic.topic)}&category=${topic.category}`}
                      className="flex items-center gap-4 p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-all group"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-primary font-bold flex-shrink-0">
                        {index + 1}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="font-medium group-hover:text-primary transition-colors">
                          {topic.topic}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge
                            className={cn('text-xs', getCategoryColor(topic.category))}
                          >
                            {getCategoryLabel(topic.category)}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            Relevance: {Math.round(topic.relevance_score * 100)}%
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-sm text-primary">Create Post</span>
                        <ArrowRight className="h-4 w-4 text-primary" />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No topics found</h3>
                <p className="text-muted-foreground mb-4">
                  Click refresh to fetch the latest trending topics
                </p>
                <Button onClick={handleRefresh} variant="gradient" className="gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Fetch Topics
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Topics by Category */}
        {Object.keys(groupedTopics).length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.entries(groupedTopics).map(([category, categoryTopics]) => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Badge className={cn('text-xs', getCategoryColor(category))}>
                      {getCategoryLabel(category)}
                    </Badge>
                    <span className="text-muted-foreground text-sm">
                      ({categoryTopics.length})
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {categoryTopics.slice(0, 5).map((topic, index) => (
                    <Link
                      key={topic.id || index}
                      href={`/posts/new?topic=${encodeURIComponent(topic.topic)}&category=${topic.category}`}
                      className="block p-2 rounded hover:bg-secondary/50 transition-colors group"
                    >
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-3 w-3 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                        <span className="text-sm truncate group-hover:text-primary transition-colors">
                          {topic.topic}
                        </span>
                      </div>
                    </Link>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
