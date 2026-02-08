import { NextRequest, NextResponse } from 'next/server';
import { postToLinkedIn } from '@/lib/linkedin';
import { getSettings, updatePost } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { postId, content, imageUrl } = body;

    // Get LinkedIn auth settings
    const linkedInAuth = await getSettings('linkedin_auth');

    if (!linkedInAuth || !linkedInAuth.isConnected) {
      return NextResponse.json(
        { error: 'LinkedIn not connected' },
        { status: 401 }
      );
    }

    // Check if token is expired
    if (new Date(linkedInAuth.expiresAt) < new Date()) {
      return NextResponse.json(
        { error: 'LinkedIn token expired. Please reconnect.' },
        { status: 401 }
      );
    }

    // Post to LinkedIn
    const result = await postToLinkedIn(
      linkedInAuth.accessToken,
      linkedInAuth.profileId,
      content,
      imageUrl
    );

    // Update post status in database
    if (postId) {
      await updatePost(postId, {
        status: 'published',
        published_at: new Date().toISOString(),
        linkedin_post_id: result.postId,
      });
    }

    return NextResponse.json({
      success: true,
      linkedInPostId: result.postId,
    });
  } catch (error) {
    console.error('Error posting to LinkedIn:', error);

    // Update post status to failed
    const body = await request.json().catch(() => ({}));
    if (body.postId) {
      await updatePost(body.postId, { status: 'failed' });
    }

    return NextResponse.json(
      { error: 'Failed to post to LinkedIn' },
      { status: 500 }
    );
  }
}
