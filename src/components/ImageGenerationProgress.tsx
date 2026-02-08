'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ImageIcon, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageGenerationProgressProps {
  isGenerating: boolean;
  className?: string;
}

const stages = [
  { label: 'Initializing...', duration: 2000 },
  { label: 'Processing prompt...', duration: 3000 },
  { label: 'Generating image...', duration: 8000 },
  { label: 'Applying styles...', duration: 4000 },
  { label: 'Finalizing...', duration: 3000 },
];

export function ImageGenerationProgress({ isGenerating, className }: ImageGenerationProgressProps) {
  const [progress, setProgress] = useState(0);
  const [currentStage, setCurrentStage] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    if (!isGenerating) {
      setProgress(0);
      setCurrentStage(0);
      setElapsedTime(0);
      return;
    }

    const totalDuration = stages.reduce((sum, s) => sum + s.duration, 0);
    const startTime = Date.now();

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      setElapsedTime(Math.floor(elapsed / 1000));

      // Calculate progress (cap at 95% until actual completion)
      const calculatedProgress = Math.min((elapsed / totalDuration) * 100, 95);
      setProgress(calculatedProgress);

      // Determine current stage
      let accumulatedTime = 0;
      for (let i = 0; i < stages.length; i++) {
        accumulatedTime += stages[i].duration;
        if (elapsed < accumulatedTime) {
          setCurrentStage(i);
          break;
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isGenerating]);

  if (!isGenerating) return null;

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center justify-center gap-3">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
          <ImageIcon className="h-8 w-8 text-primary" />
        </motion.div>
        <div className="text-center">
          <p className="text-sm font-medium">{stages[currentStage]?.label}</p>
          <p className="text-xs text-muted-foreground">{elapsedTime}s elapsed</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="relative h-2 w-full rounded-full bg-secondary overflow-hidden">
        <motion.div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-purple-500 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3 }}
        />
        <motion.div
          className="absolute inset-y-0 left-0 bg-white/20 rounded-full"
          animate={{
            x: ['0%', '100%'],
            opacity: [0, 1, 0]
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          style={{ width: '30%' }}
        />
      </div>

      {/* Progress percentage */}
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{Math.round(progress)}% complete</span>
        <span>~{Math.max(0, 20 - elapsedTime)}s remaining</span>
      </div>

      {/* Stage indicators */}
      <div className="flex justify-between gap-1">
        {stages.map((stage, index) => (
          <div
            key={index}
            className={cn(
              'flex-1 h-1 rounded-full transition-colors duration-300',
              index <= currentStage ? 'bg-primary' : 'bg-secondary'
            )}
          />
        ))}
      </div>
    </div>
  );
}
