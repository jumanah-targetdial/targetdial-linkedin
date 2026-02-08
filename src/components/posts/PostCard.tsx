'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BrandedImage } from '@/components/BrandedImage';
import {
  Heart,
  MessageCircle,
  Share2,
  Eye,
  MoreVertical,
  Edit,
  Trash2,
  Send,
  Clock,
} from 'lucide-react';
import { Post } from '@/types';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  formatRelativeTime,
  formatScheduledTime,
  truncateText,
  getStatusLabel,
  getCategoryLabel,
  getCategoryColor,
} from '@/lib/utils';
import { cn } from '@/lib/utils';

interface PostCardProps {
  post: Post;
  onDelete?: (id: string) => void;
  onPublish?: (id: string) => void;
}

const statusStyles: Record<string, string> = {
  draft: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  pending_review: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  approved: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  scheduled: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  published: 'bg-green-500/20 text-green-400 border-green-500/30',
  failed: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export function PostCard({ post, onDelete, onPublish }: PostCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="post-card group overflow-hidden">
        {/* Image */}
        {post.image_url && (
          <div className="relative aspect-video overflow-hidden">
            <BrandedImage
              src={post.image_url}
              alt={post.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              showBranding={true}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent pointer-events-none" />
          </div>
        )}

        <CardContent className={cn('p-5', !post.image_url && 'pt-5')}>
          {/* Header */}
          <div className="mb-3 flex items-start justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className={cn('border', statusStyles[post.status])}>
                {getStatusLabel(post.status)}
              </Badge>
              <Badge className={cn('border', getCategoryColor(post.topic))}>
                {getCategoryLabel(post.topic)}
              </Badge>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/posts/${post.id}`}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Link>
                </DropdownMenuItem>
                {post.status === 'approved' && (
                  <DropdownMenuItem onClick={() => onPublish?.(post.id)}>
                    <Send className="mr-2 h-4 w-4" />
                    Publish Now
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  className="text-red-400"
                  onClick={() => onDelete?.(post.id)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Title */}
          <Link href={`/posts/${post.id}`}>
            <h3 className="mb-2 text-lg font-semibold font-display text-foreground hover:text-primary transition-colors line-clamp-2">
              {post.title}
            </h3>
          </Link>

          {/* Content preview */}
          <p className="text-sm text-muted-foreground line-clamp-3">
            {truncateText(post.content, 150)}
          </p>

          {/* Hashtags */}
          {post.hashtags && post.hashtags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {post.hashtags.slice(0, 3).map((tag, index) => (
                <span
                  key={index}
                  className="text-xs text-primary/80 hover:text-primary cursor-pointer"
                >
                  {tag}
                </span>
              ))}
              {post.hashtags.length > 3 && (
                <span className="text-xs text-muted-foreground">
                  +{post.hashtags.length - 3} more
                </span>
              )}
            </div>
          )}
        </CardContent>

        <CardFooter className="border-t border-border px-5 py-3">
          <div className="flex w-full items-center justify-between">
            {/* Engagement stats */}
            <TooltipProvider>
              <div className="flex items-center gap-4">
                {post.status === 'published' && post.engagement ? (
                  <>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Heart className="h-4 w-4" />
                          <span className="text-sm">{post.engagement.likes}</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>Likes</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <MessageCircle className="h-4 w-4" />
                          <span className="text-sm">{post.engagement.comments}</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>Comments</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Share2 className="h-4 w-4" />
                          <span className="text-sm">{post.engagement.shares}</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>Shares</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Eye className="h-4 w-4" />
                          <span className="text-sm">{post.engagement.impressions}</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>Impressions</TooltipContent>
                    </Tooltip>
                  </>
                ) : post.scheduled_at ? (
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span className="text-sm">
                      Scheduled {formatScheduledTime(post.scheduled_at)}
                    </span>
                  </div>
                ) : null}
              </div>
            </TooltipProvider>

            {/* Time */}
            <span className="text-xs text-muted-foreground">
              {formatRelativeTime(post.created_at)}
            </span>
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
