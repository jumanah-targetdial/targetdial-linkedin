import { NextRequest, NextResponse } from 'next/server';
import { fetchTrendingTopics } from '@/lib/openai';
import { getTrendingTopics, saveTrendingTopics } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    // Try to get cached topics from database first
    const cachedTopics = await getTrendingTopics();

    if (cachedTopics && cachedTopics.length > 0) {
      return NextResponse.json(cachedTopics);
    }

    // If no cached topics, fetch fresh ones
    const freshTopics = await fetchTrendingTopics();

    // Save to database
    if (freshTopics.length > 0) {
      await saveTrendingTopics(freshTopics);
    }

    return NextResponse.json(freshTopics);
  } catch (error) {
    console.error('Error fetching trends:', error);
    return NextResponse.json(
      { error: 'Failed to fetch trending topics' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Force refresh trending topics
    const freshTopics = await fetchTrendingTopics();

    if (freshTopics.length > 0) {
      await saveTrendingTopics(freshTopics);
    }

    return NextResponse.json(freshTopics);
  } catch (error) {
    console.error('Error refreshing trends:', error);
    return NextResponse.json(
      { error: 'Failed to refresh trending topics' },
      { status: 500 }
    );
  }
}
