import { ImageGenerationRequest, ImageGenerationResponse } from '@/types';
import { uploadImage } from './supabase';

const IDEOGRAM_API_KEY = process.env.IDEOGRAM_API_KEY;
const IDEOGRAM_API_URL = 'https://api.ideogram.ai/generate';

export async function generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
  const styleModifiers = {
    realistic: 'photorealistic, high quality, professional photography',
    digital_art: 'digital art, modern illustration, vibrant colors',
    minimalist: 'minimalist design, clean lines, simple shapes, modern',
    corporate: 'corporate style, professional, business-oriented, clean design',
  };

  const aspectRatioMap = {
    '1:1': 'ASPECT_1_1',
    '16:9': 'ASPECT_16_9',
    '4:5': 'ASPECT_4_5',
  };

  const style = request.style || 'corporate';
  const aspectRatio = request.aspectRatio || '1:1';

  const enhancedPrompt = `${request.prompt}. Style: ${styleModifiers[style]}.
  Color palette: deep purple (#6366f1), electric blue (#3b82f6), emerald green (#10b981), dark backgrounds.
  Professional business context, modern tech aesthetic, suitable for LinkedIn.
  No text or words in the image.`;

  try {
    const response = await fetch(IDEOGRAM_API_URL, {
      method: 'POST',
      headers: {
        'Api-Key': IDEOGRAM_API_KEY!,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image_request: {
          prompt: enhancedPrompt,
          aspect_ratio: aspectRatioMap[aspectRatio],
          model: 'V_2',
          magic_prompt_option: 'AUTO',
          style_type: 'REALISTIC',
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Ideogram API error:', errorText);
      throw new Error(`Ideogram API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.data || data.data.length === 0) {
      throw new Error('No image generated');
    }

    const originalImageUrl = data.data[0].url;

    // Upload to Supabase Storage for permanent storage
    console.log('Uploading generated image to Supabase Storage...');
    let permanentImageUrl: string;

    try {
      permanentImageUrl = await uploadImage(originalImageUrl);
      console.log('Image stored permanently at:', permanentImageUrl);
    } catch (uploadError) {
      console.error('Failed to upload to Supabase, using proxy fallback:', uploadError);
      // Fallback to proxy if Supabase upload fails
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      permanentImageUrl = `${baseUrl}/api/proxy/image?url=${encodeURIComponent(originalImageUrl)}`;
    }

    return {
      imageUrl: permanentImageUrl,
      originalUrl: originalImageUrl,
      prompt: enhancedPrompt,
    };
  } catch (error) {
    console.error('Image generation error:', error);
    throw error;
  }
}

export async function regenerateImage(
  originalPrompt: string,
  feedback: string
): Promise<ImageGenerationResponse> {
  const modifiedPrompt = `${originalPrompt}. Additional requirements: ${feedback}`;

  return generateImage({
    prompt: modifiedPrompt,
    style: 'corporate',
    aspectRatio: '1:1',
  });
}
