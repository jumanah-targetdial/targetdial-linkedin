'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { BrandedImage } from '@/components/BrandedImage';
import { notifyPostPublished } from '@/store/notifications';
import {
  Sparkles,
  ImageIcon,
  RefreshCw,
  Save,
  Send,
  ArrowLeft,
  Wand2,
  Hash,
  Loader2,
  CheckCircle,
  Copy,
  Eye,
  Linkedin,
} from 'lucide-react';
import { ImageGenerationProgress } from '@/components/ImageGenerationProgress';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';

const categories = [
  { value: 'voice_ai', label: 'Voice AI' },
  { value: 'agentic_ai', label: 'Agentic AI' },
  { value: 'crm_integration', label: 'CRM Integration' },
  { value: 'lead_generation', label: 'Lead Generation' },
  { value: 'automation', label: 'Automation' },
  { value: 'retail_ai', label: 'Retail AI' },
];

const tones = [
  { value: 'professional', label: 'Professional' },
  { value: 'conversational', label: 'Conversational' },
  { value: 'educational', label: 'Educational' },
  { value: 'impactful', label: 'Impactful' },
];

function CreatePostContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Form state
  const [topic, setTopic] = useState(searchParams.get('topic') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'voice_ai');
  const [tone, setTone] = useState('professional');
  const [customPrompt, setCustomPrompt] = useState('');

  // Generated content state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState('');
  const [imagePrompt, setImagePrompt] = useState('');

  // UI state
  const [isGeneratingContent, setIsGeneratingContent] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [regenerateFeedback, setRegenerateFeedback] = useState('');
  const [showRegenerateDialog, setShowRegenerateDialog] = useState(false);
  const [regenerateType, setRegenerateType] = useState<'content' | 'image'>('content');

  const handleGenerateContent = async () => {
    if (!topic.trim()) {
      toast({
        title: 'Topic required',
        description: 'Please enter a topic to generate content.',
        variant: 'warning',
      });
      return;
    }

    setIsGeneratingContent(true);
    try {
      const response = await fetch('/api/generate/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          category,
          tone,
          includeHashtags: true,
          customPrompt: customPrompt || undefined,
        }),
      });

      if (!response.ok) throw new Error('Failed to generate content');

      const data = await response.json();
      setTitle(data.title);
      setContent(data.content);
      setHashtags(data.hashtags);
      setImagePrompt(data.imagePrompt);

      toast({
        title: 'Content generated!',
        description: 'Your post content has been created.',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Generation failed',
        description: 'Could not generate content. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGeneratingContent(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) {
      toast({
        title: 'Image prompt required',
        description: 'Generate content first or enter an image prompt.',
        variant: 'warning',
      });
      return;
    }

    setIsGeneratingImage(true);
    try {
      const response = await fetch('/api/generate/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: imagePrompt,
          style: 'corporate',
          aspectRatio: '1:1',
        }),
      });

      if (!response.ok) throw new Error('Failed to generate image');

      const data = await response.json();
      setImageUrl(data.imageUrl);

      toast({
        title: 'Image generated!',
        description: 'Your post image has been created.',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Image generation failed',
        description: 'Could not generate image. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleRegenerate = async () => {
    if (regenerateType === 'content') {
      setIsGeneratingContent(true);
      try {
        const response = await fetch('/api/generate/content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            regenerate: true,
            originalContent: content,
            feedback: regenerateFeedback,
          }),
        });

        if (!response.ok) throw new Error('Failed to regenerate content');

        const data = await response.json();
        setContent(data.content);
        setShowRegenerateDialog(false);
        setRegenerateFeedback('');

        toast({
          title: 'Content regenerated!',
          variant: 'success',
        });
      } catch (error) {
        toast({
          title: 'Regeneration failed',
          variant: 'destructive',
        });
      } finally {
        setIsGeneratingContent(false);
      }
    } else {
      setIsGeneratingImage(true);
      try {
        const response = await fetch('/api/generate/image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            regenerate: true,
            originalPrompt: imagePrompt,
            feedback: regenerateFeedback,
          }),
        });

        if (!response.ok) throw new Error('Failed to regenerate image');

        const data = await response.json();
        setImageUrl(data.imageUrl);
        setShowRegenerateDialog(false);
        setRegenerateFeedback('');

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
        setIsGeneratingImage(false);
      }
    }
  };

  const handleSavePost = async (status: 'draft' | 'pending_review') => {
    if (!title || !content) {
      toast({
        title: 'Content required',
        description: 'Please generate or enter post content first.',
        variant: 'warning',
      });
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          image_url: imageUrl || null,
          image_prompt: imagePrompt || null,
          status,
          topic: category,
          hashtags,
        }),
      });

      if (!response.ok) throw new Error('Failed to save post');

      toast({
        title: status === 'draft' ? 'Draft saved!' : 'Post ready for review!',
        description: status === 'pending_review'
          ? 'The post is now pending your approval.'
          : 'You can continue editing later.',
        variant: 'success',
      });

      router.push('/posts');
    } catch (error) {
      toast({
        title: 'Save failed',
        description: 'Could not save the post. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const copyToClipboard = () => {
    const fullContent = `${content}\n\n${hashtags.join(' ')}`;
    navigator.clipboard.writeText(fullContent);
    toast({
      title: 'Copied!',
      description: 'Post content copied to clipboard.',
      variant: 'success',
    });
  };

  return (
    <AppLayout>
      <Header
        title="Create Post"
        description="Generate AI-powered LinkedIn content"
        showCreateButton={false}
      />

      <div className="p-6">
        <Button
          variant="ghost"
          className="mb-4 gap-2"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Input */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wand2 className="h-5 w-5 text-primary" />
                  Content Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Topic / Subject
                  </label>
                  <Input
                    placeholder="e.g., How Voice AI is transforming lead generation"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Category
                    </label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Tone
                    </label>
                    <Select value={tone} onValueChange={setTone}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select tone" />
                      </SelectTrigger>
                      <SelectContent>
                        {tones.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            {t.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Custom Instructions (Optional)
                  </label>
                  <Textarea
                    placeholder="Add any specific instructions or points to include..."
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    className="min-h-[80px]"
                  />
                </div>

                <Button
                  onClick={handleGenerateContent}
                  disabled={isGeneratingContent || !topic.trim()}
                  className="w-full gap-2"
                  variant="gradient"
                >
                  {isGeneratingContent ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate Content
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Image Generation */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5 text-primary" />
                  Image Generation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Image Prompt
                  </label>
                  <Textarea
                    placeholder="Describe the image you want to generate..."
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    className="min-h-[80px]"
                  />
                </div>

                {!isGeneratingImage ? (
                  <Button
                    onClick={handleGenerateImage}
                    disabled={isGeneratingImage || !imagePrompt.trim()}
                    className="w-full gap-2"
                    variant="outline"
                  >
                    <ImageIcon className="h-4 w-4" />
                    Generate Image
                  </Button>
                ) : (
                  <div className="p-4 rounded-lg border border-border bg-secondary/30">
                    <ImageGenerationProgress isGenerating={isGeneratingImage} />
                  </div>
                )}

                {imageUrl && !isGeneratingImage && (
                  <div className="relative aspect-square rounded-lg overflow-hidden border border-border">
                    <BrandedImage
                      src={imageUrl.split('#')[0]}
                      alt="Generated image"
                      className="w-full h-full"
                      showBranding={true}
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute bottom-2 right-12 gap-1 z-10"
                      onClick={() => {
                        setRegenerateType('image');
                        setShowRegenerateDialog(true);
                      }}
                    >
                      <RefreshCw className="h-3 w-3" />
                      Regenerate
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Preview & Edit */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="h-5 w-5 text-primary" />
                    Post Preview
                  </CardTitle>
                  {content && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={copyToClipboard}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setRegenerateType('content');
                          setShowRegenerateDialog(true);
                        }}
                      >
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {!content ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Generate content to see preview</p>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        Title
                      </label>
                      <Input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="font-semibold"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        Content
                      </label>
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
                      <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                        <Hash className="h-4 w-4" />
                        Hashtags
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {hashtags.map((tag, index) => (
                          <Badge
                            key={index}
                            variant="secondary"
                            className="cursor-pointer hover:bg-destructive/20"
                            onClick={() => {
                              setHashtags(hashtags.filter((_, i) => i !== index));
                            }}
                          >
                            {tag} ×
                          </Badge>
                        ))}
                        <Input
                          placeholder="Add hashtag..."
                          className="w-32 h-6 text-xs"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              const value = (e.target as HTMLInputElement).value.trim();
                              if (value && !hashtags.includes(value)) {
                                setHashtags([...hashtags, value.startsWith('#') ? value : `#${value}`]);
                                (e.target as HTMLInputElement).value = '';
                              }
                            }
                          }}
                        />
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* LinkedIn Preview */}
            {content && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Linkedin className="h-5 w-5 text-[#0A66C2]" />
                    LinkedIn Preview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-white rounded-lg p-4 text-gray-900">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-primary flex items-center justify-center">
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
                      <div className="relative aspect-video rounded-lg overflow-hidden border">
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
            )}

            {/* Action Buttons */}
            {content && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => handleSavePost('draft')}
                  disabled={isSaving}
                >
                  <Save className="h-4 w-4" />
                  Save Draft
                </Button>
                <Button
                  variant="gradient"
                  className="flex-1 gap-2"
                  onClick={() => handleSavePost('pending_review')}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle className="h-4 w-4" />
                  )}
                  Submit for Review
                </Button>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Regenerate Dialog */}
      <Dialog open={showRegenerateDialog} onOpenChange={setShowRegenerateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Regenerate {regenerateType === 'content' ? 'Content' : 'Image'}
            </DialogTitle>
            <DialogDescription>
              Provide feedback on what you'd like to change.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder={`What would you like to change about the ${regenerateType}?`}
            value={regenerateFeedback}
            onChange={(e) => setRegenerateFeedback(e.target.value)}
            className="min-h-[100px]"
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRegenerateDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleRegenerate}
              disabled={!regenerateFeedback.trim()}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Regenerate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}

export default function CreatePostPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CreatePostContent />
    </Suspense>
  );
}
