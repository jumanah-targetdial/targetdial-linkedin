# Target Dial - LinkedIn Content Hub

An AI-powered LinkedIn content automation platform for Target Dial. Generate, review, and publish engaging LinkedIn posts with AI-generated content and images.

## Features

- **AI Content Generation**: Uses OpenAI GPT-4 to generate professional LinkedIn posts about Voice AI, Agentic AI, CRM Integration, and more
- **AI Image Generation**: Uses Ideogram API to create stunning visuals with automatic "Target Dial" branding
- **Progress Tracking**: Visual progress indicator during image generation showing percentage and stages
- **Manual Review Workflow**: Review, edit, and approve content before publishing
- **LinkedIn Integration**: Direct posting to LinkedIn with OAuth authentication
- **Content Calendar**: Plan and schedule your posts
- **Analytics Dashboard**: Track engagement and performance
- **Trending Topics**: AI-curated trending topics for inspiration
- **Dark/Light Theme**: Toggle between dark and light modes
- **Real-time Notifications**: Get notified when posts are published or need review

---

## User Guide: How to Use the App

### Step 1: Initial Setup

1. **Connect LinkedIn Account**
   - Click **Settings** in the sidebar
   - Click **Connect LinkedIn**
   - Authorize the app with your LinkedIn credentials
   - Verify "Connected" status appears in the sidebar

### Step 2: Create a Post

1. **Navigate to Create Post**
   - Click **Create Post** in the sidebar or the header button

2. **Enter Content Settings**
   - **Topic**: Describe what you want to write about
     - Example: "How Voice AI is revolutionizing customer service in 2024"
   - **Category**: Select the most relevant category (Voice AI, Agentic AI, CRM Integration, etc.)
   - **Tone**: Choose your writing style
     - Professional - Formal business tone
     - Conversational - Friendly and approachable
     - Educational - Teaching and informative
     - Impactful - Bold and attention-grabbing
   - **Custom Instructions** (Optional): Add specific requirements like CTAs or key points to include

3. **Generate Content**
   - Click **Generate Content**
   - Wait for AI to create your post
   - Review the generated:
     - Title
     - Post content
     - Hashtags
     - Image prompt

4. **Edit Content**
   - Modify the title, content, or hashtags as needed
   - Click hashtags to remove them
   - Type in the hashtag field and press Enter to add custom ones

### Step 3: Generate an Image

1. **Review Image Prompt**
   - The AI suggests an image prompt based on your content
   - Modify it if you want something different

2. **Click Generate Image**
   - Watch the **progress indicator** showing:
     - Current stage (Initializing, Processing, Generating, etc.)
     - Percentage complete
     - Estimated time remaining

3. **Review the Image**
   - Image appears with "Target Dial" branding automatically added
   - Click **Regenerate** if you want a different image

### Step 4: Preview and Save

1. **Check LinkedIn Preview**
   - See exactly how your post will appear on LinkedIn
   - Hashtags appear immediately as you add/remove them
   - Image shows with branding

2. **Save Your Post**
   - **Save Draft**: Save for later editing
   - **Submit for Review**: Mark as ready for approval

### Step 5: Review and Publish

1. **Go to All Posts**
   - View all your posts by status

2. **Open Your Post**
   - Click on any post to edit

3. **Approve (if Pending Review)**
   - Click **Approve Post** if status is "Pending Review"

4. **Publish to LinkedIn**
   - Click **Publish to LinkedIn**
   - Confirm in the dialog
   - Post goes live!

---

## Content Workflow

```
Draft → Pending Review → Approved → Published
  ↓         ↓              ↓           ↓
[Edit]   [Approve]     [Publish]   [View on LinkedIn]
```

### Post Status Guide

| Status | Meaning | Actions Available |
|--------|---------|-------------------|
| **Draft** | Work in progress | Edit, Delete |
| **Pending Review** | Ready for approval | Edit, Approve, Delete |
| **Approved** | Ready to publish | Edit, Publish, Delete |
| **Scheduled** | Set to publish later | Edit, Cancel, Delete |
| **Published** | Live on LinkedIn | View Analytics |
| **Failed** | Publishing error | Retry, Edit, Delete |

---

## Features Overview

### Dashboard
- Quick overview of your posts
- Recent activity
- Stats summary

### Trending Topics
- Discover trending AI topics
- Click any topic to create a post about it
- Filter by category

### Calendar
- View all scheduled and published posts
- Visual month/week view
- Color-coded by status

### Analytics
- Engagement metrics (likes, comments, shares)
- Performance trends
- Best performing content
- Category breakdown

### Settings
- LinkedIn connection
- API key status
- Default preferences
- Theme toggle

---

## Image Branding

All images automatically include "Target Dial" branding:
- Positioned in bottom-right corner
- White text with shadow for visibility
- Professional font styling
- Applied during display (not burned into original)

---

## Tips for Best Results

### Content Tips
1. Be specific with your topic for better results
2. Use custom instructions for specific CTAs
3. The "Educational" tone works well for thought leadership
4. Always personalize the generated content

### Image Tips
1. Keep prompts descriptive but clear
2. Mention preferred colors or styles
3. Regenerate with feedback if needed
4. The system adds professional styling automatically

### Hashtag Tips
1. Keep 3-5 hashtags for best engagement
2. Mix popular and niche hashtags
3. AI generates relevant ones automatically
4. Add industry-specific ones manually

### Publishing Tips
1. Best times: Tuesday-Thursday, 8-10 AM or 5-6 PM
2. Review the LinkedIn preview before publishing
3. Engage with comments after publishing
4. Track performance in Analytics

---

## Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **AI**: OpenAI GPT-4, Ideogram
- **Authentication**: LinkedIn OAuth 2.0
- **Automation**: n8n

## Getting Started (Developers)

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- OpenAI API key
- Ideogram API key
- LinkedIn Developer App

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your API keys:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
OPENAI_API_KEY=your_openai_key
IDEOGRAM_API_KEY=your_ideogram_key
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

3. Set up the database:
- Go to your Supabase dashboard
- Open the SQL Editor
- Run the contents of `supabase/schema.sql`

4. Configure LinkedIn OAuth:
- Go to LinkedIn Developer Console
- Add redirect URL: `http://localhost:3000/api/linkedin/callback`

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000)

---

## Troubleshooting

### "LinkedIn Not Connected"
1. Go to Settings
2. Disconnect and reconnect LinkedIn
3. Verify redirect URL matches in LinkedIn Developer Console

### "Failed to Load Image"
1. Click "Retry" on the image
2. Try regenerating the image
3. Check browser console for errors

### "Image Generation Failed"
1. Verify Ideogram API key is valid
2. Try simplifying the prompt
3. Check API rate limits

### Posts Not Saving
1. Verify Supabase connection
2. Ensure schema.sql has been run
3. Check browser console for errors

---

## Project Structure

```
├── src/
│   ├── app/                 # Next.js App Router pages
│   │   ├── api/            # API routes
│   │   ├── posts/          # Post pages
│   │   ├── calendar/       # Calendar page
│   │   ├── analytics/      # Analytics page
│   │   ├── trending/       # Trending topics page
│   │   └── settings/       # Settings page
│   ├── components/         # React components
│   │   ├── ui/            # Base UI components
│   │   ├── layout/        # Layout components
│   │   └── BrandedImage   # Image with branding
│   ├── lib/               # Utility libraries
│   ├── store/             # Zustand state management
│   └── types/             # TypeScript types
├── supabase/
│   └── schema.sql         # Database schema
└── public/
    └── logo.png           # Target Dial logo
```

---

## License

Private - Target Dial
