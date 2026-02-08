export interface Post {
  id: string;
  title: string;
  content: string;
  image_url: string | null;
  image_prompt: string | null;
  status: 'draft' | 'pending_review' | 'approved' | 'scheduled' | 'published' | 'failed';
  scheduled_at: string | null;
  published_at: string | null;
  linkedin_post_id: string | null;
  topic: string;
  hashtags: string[];
  engagement: PostEngagement | null;
  created_at: string;
  updated_at: string;
}

export interface PostEngagement {
  likes: number;
  comments: number;
  shares: number;
  impressions: number;
  clicks: number;
}

export interface TrendingTopic {
  id: string;
  topic: string;
  category: 'voice_ai' | 'agentic_ai' | 'crm_integration' | 'lead_generation' | 'automation' | 'retail_ai';
  relevance_score: number;
  source: string;
  discovered_at: string;
}

export interface ContentGenerationRequest {
  topic: string;
  category: string;
  tone: 'professional' | 'conversational' | 'educational' | 'impactful';
  includeHashtags: boolean;
  customPrompt?: string;
}

export interface ContentGenerationResponse {
  title: string;
  content: string;
  hashtags: string[];
  imagePrompt: string;
}

export interface ImageGenerationRequest {
  prompt: string;
  style?: 'realistic' | 'digital_art' | 'minimalist' | 'corporate';
  aspectRatio?: '1:1' | '16:9' | '4:5';
}

export interface ImageGenerationResponse {
  imageUrl: string;
  originalUrl?: string;
  prompt: string;
}

export interface LinkedInAuthState {
  isConnected: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: string | null;
  profileId: string | null;
  profileName: string | null;
}

export interface AnalyticsData {
  totalPosts: number;
  totalEngagement: number;
  avgLikes: number;
  avgComments: number;
  avgShares: number;
  avgImpressions: number;
  topPerformingPosts: Post[];
  engagementOverTime: EngagementDataPoint[];
  impressionsOverTime: ImpressionsDataPoint[];
  postsByCategory: CategoryCount[];
}

export interface ImpressionsDataPoint {
  name: string;
  impressions: number;
}

export interface EngagementDataPoint {
  date: string;
  likes: number;
  comments: number;
  shares: number;
  impressions: number;
}

export interface CategoryCount {
  category: string;
  count: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  status: Post['status'];
  postId: string;
}

export interface N8NWorkflowTrigger {
  action: 'generate_content' | 'generate_image' | 'post_to_linkedin' | 'fetch_trends';
  data: Record<string, any>;
}

export interface AppSettings {
  linkedInAuth: LinkedInAuthState;
  defaultTone: ContentGenerationRequest['tone'];
  defaultCategory: TrendingTopic['category'];
  autoHashtags: boolean;
  postingTimezone: string;
}
