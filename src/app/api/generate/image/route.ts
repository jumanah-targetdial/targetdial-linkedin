import { NextRequest, NextResponse } from 'next/server';
import { generateImage, regenerateImage } from '@/lib/ideogram';
import { ImageGenerationRequest } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Check if this is a regeneration request
    if (body.regenerate && body.originalPrompt) {
      const result = await regenerateImage(body.originalPrompt, body.feedback);
      return NextResponse.json(result);
    }

    // Regular image generation
    const generationRequest: ImageGenerationRequest = {
      prompt: body.prompt,
      style: body.style || 'corporate',
      aspectRatio: body.aspectRatio || '1:1',
    };

    const result = await generateImage(generationRequest);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error generating image:', error);
    return NextResponse.json(
      { error: 'Failed to generate image' },
      { status: 500 }
    );
  }
}
