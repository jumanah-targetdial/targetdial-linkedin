'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Filter, Search, Loader2 } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Header } from '@/components/layout/Header';
import { PostCard } from '@/components/posts/PostCard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toaster';
import { Post } from '@/types';

const statusFilters = [
  { value: 'all', label: 'All' },
  { value: 'pending_review', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Drafts' },
];

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    filterPosts();
  }, [posts, searchQuery, statusFilter, categoryFilter]);

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts');
      const data = await response.json();
      setPosts(data);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch posts',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const filterPosts = () => {
    let filtered = [...posts];

    if (searchQuery) {
      filtered = filtered.filter(
        (post) =>
          post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          post.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((post) => post.status === statusFilter);
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter((post) => post.topic === categoryFilter);
    }

    setFilteredPosts(filtered);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
      await fetch(`/api/posts/${id}`, { method: 'DELETE' });
      setPosts(posts.filter((p) => p.id !== id));
      toast({
        title: 'Post deleted',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Delete failed',
        variant: 'destructive',
      });
    }
  };

  const handlePublish = async (id: string) => {
    try {
      const post = posts.find((p) => p.id === id);
      if (!post) return;

      const response = await fetch('/api/linkedin/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId: id,
          content: `${post.content}\n\n${post.hashtags.join(' ')}`,
          imageUrl: post.image_url,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to publish');
      }

      setPosts(
        posts.map((p) =>
          p.id === id
            ? { ...p, status: 'published', published_at: new Date().toISOString() }
            : p
        )
      );

      toast({
        title: 'Post published!',
        description: 'Your post is now live on LinkedIn.',
        variant: 'success',
      });
    } catch (error: any) {
      toast({
        title: 'Publish failed',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const getPostCountByStatus = (status: string) => {
    if (status === 'all') return posts.length;
    return posts.filter((p) => p.status === status).length;
  };

  return (
    <AppLayout>
      <Header
        title="All Posts"
        description="Manage your LinkedIn content"
      />

      <div className="p-6 space-y-6">
        {/* Filters */}
        <Card className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search posts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {statusFilters.map((filter) => (
                  <SelectItem key={filter.value} value={filter.value}>
                    {filter.label} ({getPostCountByStatus(filter.value)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="voice_ai">Voice AI</SelectItem>
                <SelectItem value="agentic_ai">Agentic AI</SelectItem>
                <SelectItem value="crm_integration">CRM Integration</SelectItem>
                <SelectItem value="lead_generation">Lead Generation</SelectItem>
                <SelectItem value="automation">Automation</SelectItem>
                <SelectItem value="retail_ai">Retail AI</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Card>

        {/* Status Tabs */}
        <Tabs defaultValue="all" value={statusFilter} onValueChange={setStatusFilter}>
          <TabsList className="grid grid-cols-3 md:grid-cols-6 w-full">
            <TabsTrigger value="all">
              All ({getPostCountByStatus('all')})
            </TabsTrigger>
            <TabsTrigger value="pending_review">
              Pending ({getPostCountByStatus('pending_review')})
            </TabsTrigger>
            <TabsTrigger value="approved">
              Approved ({getPostCountByStatus('approved')})
            </TabsTrigger>
            <TabsTrigger value="scheduled">
              Scheduled ({getPostCountByStatus('scheduled')})
            </TabsTrigger>
            <TabsTrigger value="published">
              Published ({getPostCountByStatus('published')})
            </TabsTrigger>
            <TabsTrigger value="draft">
              Drafts ({getPostCountByStatus('draft')})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Posts Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="p-6">
                <Skeleton className="h-40 w-full mb-4" />
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </Card>
            ))}
          </div>
        ) : filteredPosts.length > 0 ? (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {filteredPosts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <PostCard
                  post={post}
                  onDelete={handleDelete}
                  onPublish={handlePublish}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <Card className="p-12 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No posts found</h3>
            <p className="text-muted-foreground">
              {searchQuery || statusFilter !== 'all' || categoryFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'Create your first post to get started'}
            </p>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
