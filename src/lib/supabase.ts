import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Image Storage Functions
const IMAGE_BUCKET = 'post-images';

export async function uploadImage(imageUrl: string, fileName?: string): Promise<string> {
  try {
    // Fetch the image from the external URL
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.status}`);
    }

    const imageBuffer = await response.arrayBuffer();
    const contentType = response.headers.get('content-type') || 'image/png';

    // Generate a unique filename
    const uniqueFileName = fileName || `${Date.now()}-${Math.random().toString(36).substring(7)}.png`;
    const filePath = `generated/${uniqueFileName}`;

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(IMAGE_BUCKET)
      .upload(filePath, imageBuffer, {
        contentType,
        cacheControl: '31536000', // Cache for 1 year
        upsert: true,
      });

    if (error) {
      console.error('Supabase storage upload error:', error);
      throw error;
    }

    // Get the public URL
    const { data: urlData } = supabase.storage
      .from(IMAGE_BUCKET)
      .getPublicUrl(filePath);

    console.log('Image uploaded to Supabase:', urlData.publicUrl);
    return urlData.publicUrl;
  } catch (error) {
    console.error('Error uploading image to Supabase:', error);
    throw error;
  }
}

export async function deleteImage(imageUrl: string): Promise<void> {
  try {
    // Extract the file path from the URL
    const urlParts = imageUrl.split(`${IMAGE_BUCKET}/`);
    if (urlParts.length < 2) return;

    const filePath = urlParts[1];

    const { error } = await supabase.storage
      .from(IMAGE_BUCKET)
      .remove([filePath]);

    if (error) {
      console.error('Error deleting image:', error);
    }
  } catch (error) {
    console.error('Error deleting image from Supabase:', error);
  }
}

// Database types
export type Database = {
  public: {
    Tables: {
      posts: {
        Row: {
          id: string;
          title: string;
          content: string;
          image_url: string | null;
          image_prompt: string | null;
          status: string;
          scheduled_at: string | null;
          published_at: string | null;
          linkedin_post_id: string | null;
          topic: string;
          hashtags: string[];
          engagement: Record<string, number> | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['posts']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['posts']['Insert']>;
      };
      trending_topics: {
        Row: {
          id: string;
          topic: string;
          category: string;
          relevance_score: number;
          source: string;
          discovered_at: string;
        };
        Insert: Omit<Database['public']['Tables']['trending_topics']['Row'], 'id' | 'discovered_at'>;
        Update: Partial<Database['public']['Tables']['trending_topics']['Insert']>;
      };
      settings: {
        Row: {
          id: string;
          key: string;
          value: Record<string, any>;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['settings']['Row'], 'id' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['settings']['Insert']>;
      };
    };
  };
};

// Helper functions
export async function getPosts(status?: string) {
  let query = supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getPost(id: string) {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

export async function createPost(post: Database['public']['Tables']['posts']['Insert']) {
  const { data, error } = await supabase
    .from('posts')
    .insert(post)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updatePost(id: string, updates: Database['public']['Tables']['posts']['Update']) {
  const { data, error } = await supabase
    .from('posts')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deletePost(id: string) {
  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function getTrendingTopics() {
  const { data, error } = await supabase
    .from('trending_topics')
    .select('*')
    .order('relevance_score', { ascending: false })
    .limit(20);

  if (error) throw error;
  return data;
}

export async function saveTrendingTopics(topics: Database['public']['Tables']['trending_topics']['Insert'][]) {
  const { data, error } = await supabase
    .from('trending_topics')
    .upsert(topics, { onConflict: 'topic' })
    .select();

  if (error) throw error;
  return data;
}

export async function getSettings(key: string) {
  console.log('getSettings called with key:', key);

  const { data, error } = await supabase
    .from('settings')
    .select('value')
    .eq('key', key)
    .single();

  if (error) {
    // PGRST116 is "not found" - that's OK, just return null
    if (error.code === 'PGRST116') {
      console.log('Settings not found for key:', key);
      return null;
    }
    console.error('Error fetching settings:', error);
    throw error;
  }

  console.log('Settings retrieved for key:', key, 'value exists:', !!data?.value);
  return data?.value;
}

export async function saveSettings(key: string, value: Record<string, any>) {
  console.log('saveSettings called with key:', key);

  const { data, error } = await supabase
    .from('settings')
    .upsert({ key, value }, { onConflict: 'key' })
    .select()
    .single();

  if (error) {
    console.error('Error saving settings:', error);
    throw error;
  }

  console.log('Settings saved successfully:', data);
  return data;
}

export async function getAnalytics() {
  // Get all posts for category breakdown
  const { data: allPosts, error: allPostsError } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false });

  if (allPostsError) throw allPostsError;

  // Get published posts for engagement stats
  const publishedPosts = allPosts?.filter(p => p.status === 'published') || [];

  // Calculate posts by category (from ALL posts)
  const categoryMap: Record<string, number> = {};
  const categoryLabels: Record<string, string> = {
    voice_ai: 'Voice AI',
    agentic_ai: 'Agentic AI',
    crm_integration: 'CRM Integration',
    lead_generation: 'Lead Generation',
    automation: 'Automation',
    retail_ai: 'Retail AI',
  };

  (allPosts || []).forEach(post => {
    const cat = post.topic || 'automation';
    categoryMap[cat] = (categoryMap[cat] || 0) + 1;
  });

  const postsByCategory = Object.entries(categoryMap).map(([key, value]) => ({
    name: categoryLabels[key] || key,
    value,
  }));

  // Calculate engagement over time (last 7 days) from published posts
  const today = new Date();
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const engagementOverTime = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const dayName = dayNames[date.getDay()];

    // Find posts published on this day
    const dayPosts = publishedPosts.filter(p => {
      if (!p.published_at) return false;
      return p.published_at.split('T')[0] === dateStr;
    });

    // Sum engagement for that day
    const dayLikes = dayPosts.reduce((sum, p) => sum + (p.engagement?.likes || 0), 0);
    const dayComments = dayPosts.reduce((sum, p) => sum + (p.engagement?.comments || 0), 0);
    const dayShares = dayPosts.reduce((sum, p) => sum + (p.engagement?.shares || 0), 0);

    engagementOverTime.push({
      name: dayName,
      likes: dayLikes,
      comments: dayComments,
      shares: dayShares,
    });
  }

  // Calculate impressions over time (last 4 weeks)
  const impressionsOverTime = [];
  for (let i = 3; i >= 0; i--) {
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - (i + 1) * 7);
    const weekEnd = new Date(today);
    weekEnd.setDate(weekEnd.getDate() - i * 7);

    const weekPosts = publishedPosts.filter(p => {
      if (!p.published_at) return false;
      const pubDate = new Date(p.published_at);
      return pubDate >= weekStart && pubDate < weekEnd;
    });

    const weekImpressions = weekPosts.reduce((sum, p) => sum + (p.engagement?.impressions || 0), 0);

    impressionsOverTime.push({
      name: `Week ${4 - i}`,
      impressions: weekImpressions,
    });
  }

  if (publishedPosts.length === 0) {
    return {
      totalPosts: allPosts?.length || 0,
      totalEngagement: 0,
      avgLikes: 0,
      avgComments: 0,
      avgShares: 0,
      avgImpressions: 0,
      topPerformingPosts: [],
      engagementOverTime,
      impressionsOverTime,
      postsByCategory,
    };
  }

  const totalEngagement = publishedPosts.reduce((sum, post) => {
    const eng = post.engagement || {};
    return sum + (eng.likes || 0) + (eng.comments || 0) + (eng.shares || 0);
  }, 0);

  const avgLikes = publishedPosts.reduce((sum, p) => sum + (p.engagement?.likes || 0), 0) / publishedPosts.length;
  const avgComments = publishedPosts.reduce((sum, p) => sum + (p.engagement?.comments || 0), 0) / publishedPosts.length;
  const avgShares = publishedPosts.reduce((sum, p) => sum + (p.engagement?.shares || 0), 0) / publishedPosts.length;
  const avgImpressions = publishedPosts.reduce((sum, p) => sum + (p.engagement?.impressions || 0), 0) / publishedPosts.length;

  const topPerformingPosts = [...publishedPosts]
    .sort((a, b) => {
      const engA = (a.engagement?.likes || 0) + (a.engagement?.comments || 0) * 2 + (a.engagement?.shares || 0) * 3;
      const engB = (b.engagement?.likes || 0) + (b.engagement?.comments || 0) * 2 + (b.engagement?.shares || 0) * 3;
      return engB - engA;
    })
    .slice(0, 5);

  return {
    totalPosts: allPosts?.length || 0,
    totalEngagement,
    avgLikes: Math.round(avgLikes),
    avgComments: Math.round(avgComments),
    avgShares: Math.round(avgShares),
    avgImpressions: Math.round(avgImpressions),
    topPerformingPosts,
    engagementOverTime,
    impressionsOverTime,
    postsByCategory,
  };
}
