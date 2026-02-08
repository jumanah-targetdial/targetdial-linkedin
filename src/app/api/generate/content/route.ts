import { NextRequest, NextResponse } from 'next/server';
import { generatePostContent, regenerateContent } from '@/lib/openai';
import { ContentGenerationRequest } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Check if this is a regeneration request
    if (body.regenerate && body.originalContent) {
      const result = await regenerateContent(body.originalContent, body.feedback);
      return NextResponse.json(result);
    }

    // Regular content generation
    const generationRequest: ContentGenerationRequest = {
      topic: body.topic,
      category: body.category,
      tone: body.tone || 'professional',
      includeHashtags: body.includeHashtags !== false,
      customPrompt: body.customPrompt,
    };

    const result = await generatePostContent(generationRequest);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error generating content:', error);
    return NextResponse.json(
      { error: 'Failed to generate content' },
      { status: 500 }
    );
  }
}
