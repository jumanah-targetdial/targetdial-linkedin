import OpenAI from 'openai';
import { ContentGenerationRequest, ContentGenerationResponse } from '@/types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const TARGET_DIAL_CONTEXT = `
Target Dial is a cutting-edge voice automation company that revolutionizes how businesses handle communications and lead generation.

Key Services:
- AI Voice Agents: Handle up to 20 calls simultaneously in 20+ languages
- Appointment Scheduling: Automated booking and calendar integration
- Lead Qualification: AI identifies serious prospects and captures contact information
- 24/7 Customer Support: After-hours call handling and customer engagement
- CRM Integration: Seamless connectivity with HubSpot, Salesforce, Zendesk, and 8+ other platforms
- Call Analytics: Recordings, transcripts, summaries, and real-time monitoring

Value Propositions:
- "10x better than voicemail. 10x cheaper than hiring staff"
- "Never Miss Revenue" — capture every call around the clock
- "Instant Trained Expert" — no hiring or staff training needed
- Setup "under an hour"

Target Dial helps businesses grow by automating outbound lead generation, handling all calls (scheduling, booking, Q&A, routing, transfers), and creating automated workflows that qualify and nurture leads efficiently.
`;

const HASHTAG_POOL = [
  '#VoiceAI', '#AgenticAI', '#AIAutomation', '#LeadGeneration', '#BusinessGrowth',
  '#CRMIntegration', '#SalesAutomation', '#AIVoiceAgents', '#RetailAI', '#ConversationalAI',
  '#BusinessEfficiency', '#AutomatedSales', '#AIForBusiness', '#DigitalTransformation',
  '#SmartAutomation', '#AILeads', '#VoiceTechnology', '#CustomerExperience', '#AIInnovation',
  '#FutureOfWork', '#SalesAI', '#MarketingAutomation', '#AIAssistant', '#WorkflowAutomation',
  '#TechInnovation', '#AIRevolution', '#SmartBusiness', '#GrowthHacking', '#B2BSales'
];

export async function generatePostContent(request: ContentGenerationRequest): Promise<ContentGenerationResponse> {
  const toneInstructions = {
    professional: 'Use a professional, authoritative tone suitable for LinkedIn business audiences.',
    conversational: 'Use a friendly, conversational tone that feels approachable yet professional.',
    educational: 'Use an educational tone that teaches and informs, breaking down complex concepts.',
    impactful: 'Use a bold, impactful tone with strong statements that grab attention.',
  };

  const categoryContext = {
    voice_ai: 'Focus on voice AI technology, voice assistants, and voice-enabled automation.',
    agentic_ai: 'Focus on autonomous AI agents, AI decision-making, and intelligent automation.',
    crm_integration: 'Focus on CRM systems, data integration, and unified customer management.',
    lead_generation: 'Focus on lead capture, qualification, nurturing, and conversion strategies.',
    automation: 'Focus on workflow automation, process optimization, and efficiency gains.',
    retail_ai: 'Focus on AI applications in retail, customer service, and commerce.',
  };

  const prompt = `You are a LinkedIn content strategist for Target Dial, a voice AI automation company.

${TARGET_DIAL_CONTEXT}

Create a LinkedIn post about the following topic: "${request.topic}"

Category focus: ${categoryContext[request.category as keyof typeof categoryContext] || 'General AI and automation'}

${toneInstructions[request.tone]}

${request.customPrompt ? `Additional instructions: ${request.customPrompt}` : ''}

Requirements:
1. The post should be 150-280 words (optimal LinkedIn length)
2. Start with a hook that grabs attention (question, bold statement, or surprising fact)
3. Include valuable insights or actionable takeaways
4. Subtly position Target Dial as a thought leader without being overly promotional
5. End with a thought-provoking question or call-to-action to drive engagement
6. Make it educational and valuable for the reader

Generate:
1. A compelling title (5-10 words)
2. The full post content
3. An image prompt for Ideogram that would complement this post (describe a professional, modern visual)

Respond in this exact JSON format:
{
  "title": "Your compelling title here",
  "content": "Your full LinkedIn post content here",
  "imagePrompt": "A detailed prompt for generating a professional image that complements the post"
}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: 'You are an expert LinkedIn content strategist specializing in B2B tech and AI companies. You create engaging, valuable content that drives engagement and positions brands as thought leaders. Always respond with valid JSON.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.8,
    max_tokens: 1500,
    response_format: { type: 'json_object' },
  });

  const result = JSON.parse(response.choices[0].message.content || '{}');

  // Select relevant hashtags
  const selectedHashtags = selectRelevantHashtags(request.topic, request.category, 5);

  return {
    title: result.title || 'Untitled Post',
    content: result.content || '',
    hashtags: request.includeHashtags ? selectedHashtags : [],
    imagePrompt: result.imagePrompt || `Professional business illustration about ${request.topic}, modern minimalist style, blue and purple gradient, tech-inspired`,
  };
}

function selectRelevantHashtags(topic: string, category: string, count: number): string[] {
  // Priority hashtags based on category
  const categoryHashtags: Record<string, string[]> = {
    voice_ai: ['#VoiceAI', '#AIVoiceAgents', '#ConversationalAI', '#VoiceTechnology'],
    agentic_ai: ['#AgenticAI', '#AIAutomation', '#AIAssistant', '#SmartAutomation'],
    crm_integration: ['#CRMIntegration', '#SalesAutomation', '#CustomerExperience'],
    lead_generation: ['#LeadGeneration', '#SalesAI', '#B2BSales', '#GrowthHacking'],
    automation: ['#WorkflowAutomation', '#AutomatedSales', '#BusinessEfficiency'],
    retail_ai: ['#RetailAI', '#AIForBusiness', '#CustomerExperience'],
  };

  const priorityTags = categoryHashtags[category] || [];
  const remainingTags = HASHTAG_POOL.filter(tag => !priorityTags.includes(tag));

  // Shuffle remaining tags
  const shuffled = remainingTags.sort(() => Math.random() - 0.5);

  // Combine priority tags with random selection
  const selected = [...priorityTags.slice(0, 2), ...shuffled.slice(0, count - 2)];

  return selected.slice(0, count);
}

export async function regenerateContent(
  originalContent: string,
  feedback: string
): Promise<{ content: string }> {
  const prompt = `Here is a LinkedIn post that needs revision:

"${originalContent}"

Feedback/Instructions for revision: ${feedback}

Please rewrite the post incorporating this feedback while maintaining the professional, educational tone suitable for Target Dial (a voice AI automation company). Keep it between 150-280 words.

Respond with just the revised content, no additional text.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: 'You are an expert LinkedIn content editor. Revise content based on feedback while maintaining quality and engagement.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.7,
    max_tokens: 1000,
  });

  return {
    content: response.choices[0].message.content || originalContent,
  };
}

export async function fetchTrendingTopics(): Promise<Array<{
  topic: string;
  category: string;
  relevance_score: number;
  source: string;
}>> {
  const prompt = `You are a trend analyst specializing in AI, voice technology, and business automation.

Generate 10 trending topics that would be highly relevant for Target Dial (a voice AI automation company) to post about on LinkedIn.

Focus areas:
1. Voice AI and conversational AI trends
2. Agentic AI and autonomous systems
3. CRM integrations and sales automation
4. Lead generation strategies with AI
5. Business workflow automation
6. Retail and customer service AI

For each topic, provide:
- A specific, engaging topic title
- Category (voice_ai, agentic_ai, crm_integration, lead_generation, automation, retail_ai)
- Relevance score (0.1 to 1.0 based on current market interest)
- Source type (industry_trend, news, research, thought_leadership)

Respond in JSON format:
{
  "topics": [
    {
      "topic": "Topic title here",
      "category": "category_name",
      "relevance_score": 0.9,
      "source": "source_type"
    }
  ]
}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: 'You are a trend analyst. Always respond with valid JSON containing current, relevant topics.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.9,
    max_tokens: 2000,
    response_format: { type: 'json_object' },
  });

  const result = JSON.parse(response.choices[0].message.content || '{"topics": []}');
  return result.topics || [];
}
