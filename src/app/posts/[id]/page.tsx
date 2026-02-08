'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { BrandedImage } from '@/components/BrandedImage';
import { ImageGenerationProgress } from '@/components/ImageGenerationProgress';
import { notifyPostPublished, notifyPostFailed } from '@/store/notifications';
import {
  ArrowLeft,
  Save,
  Send,
  Trash2,
  RefreshCw,
  ImageIcon,
  Loader2,
  CheckCircle,
  Clock,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toaster';
import { Post } from '@/types';
import { getStatusLabel, getCategoryLabel, formatDateTime } from '@/lib/utils';
import { cn } from '@/lib/utils';

const statusStyles: Record<string, string> = {
  draft: 'bg-gray-500/20 text-gray-400',
  pending_review: 'bg-yellow-500/20 text-yellow-400',
  approved: 'bg-blue-500/20 text-blue-400',
  scheduled: 'bg-purple-500/20 text-purple-400',
  published: 'bg-green-500/20 text-green-400',
  failed: 'bg-red-500/20 text-red-400',
};

export default function PostDetailPage() {
  const router = useRouter();
  const params = useParams();
  const postId = params.id as string;

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  // Edit state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState('');
  const [imagePrompt, setImagePrompt] = useState('');
  const [status, setStatus] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');

  // Dialog states
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [isRegeneratingImage, setIsRegeneratingImage] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [postId]);

  const fetchPost = async () => {
    try {
      const response = await fetch(`/api/posts/${postId}`);
      if (!response.ok) throw new Error('Post not found');

      const data = await response.json();
      setPost(data);
      setTitle(data.title);
      setContent(data.content);
      setHashtags(data.hashtags || []);
      setImageUrl(data.image_url || '');
      setImagePrompt(data.image_prompt || '');
      setStatus(data.status);
      setScheduledAt(data.scheduled_at || '');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load post',
        variant: 'destructive',
      });
      router.push('/posts');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          hashtags,
          image_url: imageUrl,
          image_prompt: imagePrompt,
          status,
          scheduled_at: scheduledAt || null,
        }),
      });

      if (!response.ok) throw new Error('Failed to save');

      const updatedPost = await response.json();
      setPost(updatedPost);

      toast({
        title: 'Saved!',
        description: 'Post updated successfully.',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Save failed',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async () => {
    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'approved' }),
      });

      if (!response.ok) throw new Error('Failed to approve');

      setStatus('approved');
      toast({
        title: 'Post approved!',
        description: 'Ready to publish.',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Approval failed',
        variant: 'destructive',
      });
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const response = await fetch('/api/linkedin/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId,
          content: `${content}\n\n${hashtags.join(' ')}`,
          imageUrl: imageUrl?.split('#')[0],
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to publish');
      }

      setStatus('published');
      setShowPublishDialog(false);

      // Add notification
      notifyPostPublished(title, postId);

      toast({
        title: 'Published!',
        description: 'Your post is now live on LinkedIn.',
        variant: 'success',
      });
    } catch (error: any) {
      // Add failure notification
      notifyPostFailed(title, error.message);

      toast({
        title: 'Publish failed',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setPublishing(false);
    }
  };

  const handleDelete = async () => {
    try {
      await fetch(`/api/posts/${postId}`, { method: 'DELETE' });
      toast({
        title: 'Post deleted',
        variant: 'success',
      });
      router.push('/posts');
    } catch (error) {
      toast({
        title: 'Delete failed',
        variant: 'destructive',
      });
    }
  };

  const handleRegenerateImage = async () => {
    if (!imagePrompt) return;

    setIsRegeneratingImage(true);
    try {
      const response = await fetch('/api/generate/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: imagePrompt,
          style: 'corporate',
        }),
      });

      if (!response.ok) throw new Error('Failed to regenerate');

      const data = await response.json();
      setImageUrl(data.imageUrl);

      toast({
        title: 'Image regenerated!',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Regeneration failed',
        variant: 'destructive',
      });
    } finally {
      setIsRegeneratingImage(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <Header title="Loading..." showCreateButton={false} />
        <div className="p-6 space-y-6">
          <Skeleton className="h-10 w-48" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Skeleton className="h-96" />
            <Skeleton className="h-96" />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!post) return null;

  return (
    <AppLayout>
      <Header title="Edit Post" showCreateButton={false} />

      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" className="gap-2" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>

          <div className="flex items-center gap-3">
            <Badge className={cn('text-sm', statusStyles[status])}>
              {getStatusLabel(status)}
            </Badge>

            <Button
              variant="outline"
              className="gap-2 text-red-400 hover:text-red-300"
              onClick={() => setShowDeleteDialog(true)}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Edit Form */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Post Content</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Title</label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Content</label>
                  <Textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="min-h-[200px]"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {content.length} characters
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Hashtags</label>
                  <div className="flex flex-wrap gap-2">
                    {hashtags.map((tag, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="cursor-pointer hover:bg-destructive/20"
                        onClick={() => setHashtags(hashtags.filter((_, i) => i !== index))}
                      >
                        {tag} ×
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Status</label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="pending_review">Pending Review</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {status === 'scheduled' && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      <Clock className="h-4 w-4 inline mr-1" />
                      Schedule For (EST)
                    </label>
                    <Input
                      type="datetime-local"
                      value={scheduledAt ? scheduledAt.slice(0, 16) : ''}
                      onChange={(e) => {
                        // Convert local time to EST
                        const localDate = new Date(e.target.value);
                        setScheduledAt(localDate.toISOString());
                      }}
                    />
                    {scheduledAt && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Will post at: {new Date(scheduledAt).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                          hour12: true,
                          timeZone: 'America/New_York',
                        })} EST
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Image */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" />
                  Post Image
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Image Prompt</label>
                  <Textarea
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    className="min-h-[80px]"
                  />
                </div>

                {isRegeneratingImage ? (
                  <div className="p-4 rounded-lg border border-border bg-secondary/30">
                    <ImageGenerationProgress isGenerating={isRegeneratingImage} />
                  </div>
                ) : imageUrl ? (
                  <div className="relative aspect-square rounded-lg overflow-hidden border border-border">
                    <BrandedImage
                      src={imageUrl}
                      alt="Post image"
                      className="w-full h-full"
                      showBranding={true}
                    />
                  </div>
                ) : null}

                {!isRegeneratingImage && (
                  <Button
                    variant="outline"
                    className="w-full gap-2"
                    onClick={handleRegenerateImage}
                    disabled={isRegeneratingImage || !imagePrompt}
                  >
                    <RefreshCw className="h-4 w-4" />
                    {imageUrl ? 'Regenerate Image' : 'Generate Image'}
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Preview & Actions */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>LinkedIn Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-white rounded-lg p-4 text-gray-900">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-white border flex items-center justify-center">
                      <img src="/logo.png" alt="Target Dial" className="w-8 h-8 object-contain" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Target Dial</p>
                      <p className="text-xs text-gray-500">AI Voice Automation</p>
                    </div>
                  </div>

                  <p className="text-sm whitespace-pre-wrap mb-3 text-gray-800">{content}</p>

                  {hashtags.length > 0 && (
                    <p className="text-sm text-blue-600 mb-3">{hashtags.join(' ')}</p>
                  )}

                  {imageUrl && (
                    <div className="mt-3 relative aspect-square rounded-lg overflow-hidden">
                      <BrandedImage
                        src={imageUrl}
                        alt="Preview"
                        className="w-full h-full"
                        showBranding={true}
                      />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card className="p-6 space-y-3">
              <Button
                className="w-full gap-2"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Changes
              </Button>

              {status === 'pending_review' && (
                <Button
                  variant="outline"
                  className="w-full gap-2"
                  onClick={handleApprove}
                >
                  <CheckCircle className="h-4 w-4" />
                  Approve Post
                </Button>
              )}

              {(status === 'approved' || status === 'pending_review') && (
                <Button
                  variant="gradient"
                  className="w-full gap-2"
                  onClick={() => setShowPublishDialog(true)}
                >
                  <Send className="h-4 w-4" />
                  Publish to LinkedIn
                </Button>
              )}

              {post.published_at && (
                <p className="text-xs text-center text-muted-foreground">
                  Published on {formatDateTime(post.published_at)}
                </p>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* Delete Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Post</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this post? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Publish Dialog */}
      <Dialog open={showPublishDialog} onOpenChange={setShowPublishDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Publish to LinkedIn</DialogTitle>
            <DialogDescription>
              This will post the content to your connected LinkedIn account. Make sure you've reviewed everything.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPublishDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="gradient"
              onClick={handlePublish}
              disabled={publishing}
            >
              {publishing ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              Publish Now
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
