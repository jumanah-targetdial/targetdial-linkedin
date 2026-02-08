-- Target Dial LinkedIn Automation Database Schema
-- Run this in your Supabase SQL editor to set up the database

-- =============================================
-- IMPORTANT: Set up Storage Bucket FIRST
-- =============================================
-- Go to Supabase Dashboard > Storage > New Bucket
-- Create a bucket named: post-images
-- Make it PUBLIC (so images can be accessed without authentication)
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Posts table
CREATE TABLE IF NOT EXISTS posts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    content TEXT NOT NULL,
    image_url TEXT,
    image_prompt TEXT,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'pending_review', 'approved', 'scheduled', 'published', 'failed')),
    scheduled_at TIMESTAMPTZ,
    published_at TIMESTAMPTZ,
    linkedin_post_id VARCHAR(255),
    topic VARCHAR(100) DEFAULT 'automation',
    hashtags TEXT[] DEFAULT '{}',
    engagement JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trending topics table
CREATE TABLE IF NOT EXISTS trending_topics (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    topic VARCHAR(500) NOT NULL UNIQUE,
    category VARCHAR(100) NOT NULL CHECK (category IN ('voice_ai', 'agentic_ai', 'crm_integration', 'lead_generation', 'automation', 'retail_ai')),
    relevance_score DECIMAL(3,2) DEFAULT 0.5,
    source VARCHAR(100) DEFAULT 'ai_generated',
    discovered_at TIMESTAMPTZ DEFAULT NOW()
);

-- Settings table
CREATE TABLE IF NOT EXISTS settings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    key VARCHAR(100) NOT NULL UNIQUE,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_scheduled_at ON posts(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_posts_topic ON posts(topic);
CREATE INDEX IF NOT EXISTS idx_trending_topics_category ON trending_topics(category);
CREATE INDEX IF NOT EXISTS idx_trending_topics_relevance ON trending_topics(relevance_score DESC);
CREATE INDEX IF NOT EXISTS idx_settings_key ON settings(key);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to posts table
DROP TRIGGER IF EXISTS update_posts_updated_at ON posts;
CREATE TRIGGER update_posts_updated_at
    BEFORE UPDATE ON posts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Apply trigger to settings table
DROP TRIGGER IF EXISTS update_settings_updated_at ON settings;
CREATE TRIGGER update_settings_updated_at
    BEFORE UPDATE ON settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (optional, for multi-tenant scenarios)
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE trending_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (adjust as needed for your auth requirements)
CREATE POLICY "Allow all operations on posts" ON posts FOR ALL USING (true);
CREATE POLICY "Allow all operations on trending_topics" ON trending_topics FOR ALL USING (true);
CREATE POLICY "Allow all operations on settings" ON settings FOR ALL USING (true);

-- Insert some sample trending topics
INSERT INTO trending_topics (topic, category, relevance_score, source) VALUES
    ('How Voice AI is Revolutionizing Customer Service', 'voice_ai', 0.95, 'ai_generated'),
    ('The Rise of Agentic AI: Autonomous Decision Making', 'agentic_ai', 0.92, 'ai_generated'),
    ('CRM Integration Best Practices for 2024', 'crm_integration', 0.88, 'ai_generated'),
    ('AI-Powered Lead Generation Strategies', 'lead_generation', 0.90, 'ai_generated'),
    ('Workflow Automation: From Manual to Magical', 'automation', 0.87, 'ai_generated'),
    ('Voice AI in Retail: Transforming the Shopping Experience', 'retail_ai', 0.85, 'ai_generated'),
    ('Building Conversational AI That Feels Human', 'voice_ai', 0.91, 'ai_generated'),
    ('Why Businesses Are Switching to AI Receptionists', 'voice_ai', 0.93, 'ai_generated'),
    ('The ROI of AI Voice Agents: A Deep Dive', 'voice_ai', 0.89, 'ai_generated'),
    ('Integrating Voice AI with Your Existing CRM', 'crm_integration', 0.86, 'ai_generated')
ON CONFLICT (topic) DO NOTHING;

-- =============================================
-- Storage Bucket Policies (run after creating the bucket)
-- =============================================
-- These policies allow public read access and authenticated write access

-- Allow public read access to post-images bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('post-images', 'post-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Policy to allow anyone to read images
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'post-images');

-- Policy to allow anyone to upload images (for the app to work)
CREATE POLICY "Allow Uploads"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'post-images');

-- Policy to allow anyone to update images
CREATE POLICY "Allow Updates"
ON storage.objects FOR UPDATE
USING (bucket_id = 'post-images');

-- Policy to allow anyone to delete images
CREATE POLICY "Allow Deletes"
ON storage.objects FOR DELETE
USING (bucket_id = 'post-images');
