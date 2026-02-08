'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { ImageIcon, AlertCircle } from 'lucide-react';

interface BrandedImageProps {
  src: string;
  alt: string;
  className?: string;
  showBranding?: boolean;
  onBrandedImageReady?: (dataUrl: string) => void;
}

export function BrandedImage({
  src,
  alt,
  className,
  showBranding = true,
  onBrandedImageReady,
}: BrandedImageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!src) {
      setError(true);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(false);

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Set canvas size to match image
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw the original image
      ctx.drawImage(img, 0, 0);

      if (showBranding) {
        // Add branding text
        const fontSize = Math.max(20, Math.min(img.width * 0.04, 48));
        ctx.font = `600 ${fontSize}px "Inter", "Segoe UI", -apple-system, sans-serif`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';

        // Text position (bottom right with padding)
        const padding = img.width * 0.025;
        const x = img.width - padding;
        const y = img.height - padding;

        // Draw shadow for visibility on any background
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;

        // Draw white text with slight opacity
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.fillText('Target Dial', x, y);

        // Reset shadow
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
      }

      setIsLoading(false);
      setError(false);

      // If callback provided, send the branded image data URL
      if (onBrandedImageReady) {
        const dataUrl = canvas.toDataURL('image/png', 0.95);
        onBrandedImageReady(dataUrl);
      }
    };

    img.onerror = () => {
      console.error('Failed to load image:', src);
      // Retry up to 2 times with a delay
      if (retryCount < 2) {
        setTimeout(() => {
          setRetryCount(prev => prev + 1);
        }, 1000);
      } else {
        setError(true);
        setIsLoading(false);
      }
    };

    // Clean the URL - remove any hash fragments
    let cleanSrc = src.split('#')[0];

    // Supabase Storage URLs don't need proxying
    const isSupabaseUrl = cleanSrc.includes('supabase.co/storage');

    // If the URL is not already proxied, not a Supabase URL, and is an external URL, proxy it
    if (!cleanSrc.includes('/api/proxy/image') && !isSupabaseUrl && cleanSrc.startsWith('http') && !cleanSrc.includes('localhost')) {
      cleanSrc = `/api/proxy/image?url=${encodeURIComponent(cleanSrc)}`;
    }

    img.src = cleanSrc;
  }, [src, showBranding, onBrandedImageReady, retryCount]);

  if (error) {
    return (
      <div className={cn('flex flex-col items-center justify-center bg-secondary/50 text-muted-foreground gap-2 p-4', className)}>
        <AlertCircle className="h-8 w-8 opacity-50" />
        <span className="text-sm">Failed to load image</span>
        <button
          onClick={() => {
            setRetryCount(0);
            setError(false);
            setIsLoading(true);
          }}
          className="text-xs text-primary hover:underline"
        >
          Click to retry
        </button>
      </div>
    );
  }

  return (
    <div className={cn('relative', className)}>
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-secondary/50 gap-2">
          <div className="relative">
            <ImageIcon className="h-8 w-8 text-muted-foreground animate-pulse" />
          </div>
          <span className="text-xs text-muted-foreground">Loading image...</span>
        </div>
      )}
      <canvas
        ref={canvasRef}
        className={cn('w-full h-full object-cover', isLoading && 'opacity-0')}
        style={{ display: 'block' }}
      />
    </div>
  );
}
