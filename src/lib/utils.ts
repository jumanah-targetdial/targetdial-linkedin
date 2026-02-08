import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/New_York',
  });
}

export function formatRelativeTime(date: string | Date): string {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(date);
}

// Format scheduled time for future dates (EST timezone)
export function formatScheduledTime(date: string | Date): string {
  const now = new Date();
  const scheduledDate = new Date(date);
  const diffMs = scheduledDate.getTime() - now.getTime();

  // If the scheduled time is in the past, show when it was supposed to be
  if (diffMs < 0) {
    return formatDateTimeEST(date);
  }

  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Now';
  if (diffMins < 60) return `in ${diffMins}m`;
  if (diffHours < 24) return `in ${diffHours}h`;
  if (diffDays < 7) return `in ${diffDays}d`;

  // For dates more than a week away, show the actual date in EST
  return formatDateTimeEST(date);
}

// Format date/time specifically in EST timezone
export function formatDateTimeEST(date: string | Date): string {
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'America/New_York',
  }) + ' EST';
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    draft: 'bg-gray-500',
    pending_review: 'bg-yellow-500',
    approved: 'bg-blue-500',
    scheduled: 'bg-purple-500',
    published: 'bg-green-500',
    failed: 'bg-red-500',
  };
  return colors[status] || 'bg-gray-500';
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    draft: 'Draft',
    pending_review: 'Pending Review',
    approved: 'Approved',
    scheduled: 'Scheduled',
    published: 'Published',
    failed: 'Failed',
  };
  return labels[status] || status;
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    voice_ai: 'Voice AI',
    agentic_ai: 'Agentic AI',
    crm_integration: 'CRM Integration',
    lead_generation: 'Lead Generation',
    automation: 'Automation',
    retail_ai: 'Retail AI',
  };
  return labels[category] || category;
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    voice_ai: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    agentic_ai: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    crm_integration: 'bg-green-500/20 text-green-400 border-green-500/30',
    lead_generation: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    automation: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    retail_ai: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  };
  return colors[category] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}
