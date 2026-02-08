import { NextRequest, NextResponse } from 'next/server';
import { getPosts, createPost } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;

    const posts = await getPosts(status);
    return NextResponse.json(posts);
  } catch (error) {
    console.error('Error fetching posts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch posts' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const post = await createPost({
      title: body.title,
      content: body.content,
      image_url: body.image_url || null,
      image_prompt: body.image_prompt || null,
      status: body.status || 'draft',
      scheduled_at: body.scheduled_at || null,
      published_at: null,
      linkedin_post_id: null,
      topic: body.topic || 'automation',
      hashtags: body.hashtags || [],
      engagement: null,
    });

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error('Error creating post:', error);
    return NextResponse.json(
      { error: 'Failed to create post' },
      { status: 500 }
    );
  }
}
