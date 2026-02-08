import { NextRequest, NextResponse } from 'next/server';
import { exchangeCodeForTokens, getProfile } from '@/lib/linkedin';
import { saveSettings } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const error = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');

    console.log('LinkedIn callback received:', { code: code ? 'present' : 'missing', error, errorDescription });

    if (error) {
      const errorMsg = errorDescription || error;
      console.error('LinkedIn OAuth error:', errorMsg);
      return NextResponse.redirect(
        new URL(`/settings?error=${encodeURIComponent(errorMsg)}`, request.url)
      );
    }

    if (!code) {
      console.error('No authorization code received');
      return NextResponse.redirect(
        new URL('/settings?error=No authorization code received', request.url)
      );
    }

    // Exchange code for tokens
    console.log('Exchanging code for tokens...');
    const tokens = await exchangeCodeForTokens(code);
    console.log('Tokens received:', { hasAccessToken: !!tokens.accessToken, expiresAt: tokens.expiresAt });

    // Get user profile
    console.log('Fetching user profile...');
    const profile = await getProfile(tokens.accessToken);
    console.log('Profile received:', { id: profile.id, name: `${profile.localizedFirstName} ${profile.localizedLastName}` });

    // Save to database
    console.log('Saving LinkedIn auth to database...');
    const savedSettings = await saveSettings('linkedin_auth', {
      isConnected: true,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresAt: tokens.expiresAt,
      profileId: profile.id,
      profileName: `${profile.localizedFirstName} ${profile.localizedLastName}`,
    });
    console.log('Settings saved successfully:', savedSettings ? 'yes' : 'no');

    return NextResponse.redirect(
      new URL('/settings?success=LinkedIn connected successfully', request.url)
    );
  } catch (error: any) {
    console.error('LinkedIn callback error:', error);
    console.error('Error details:', error.message, error.stack);
    const errorMsg = encodeURIComponent(error.message || 'Failed to connect LinkedIn');
    return NextResponse.redirect(
      new URL(`/settings?error=${errorMsg}`, request.url)
    );
  }
}
