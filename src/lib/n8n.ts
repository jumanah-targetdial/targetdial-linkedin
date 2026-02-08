const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL;
const N8N_BASE_URL = process.env.N8N_BASE_URL;

export interface N8NWebhookPayload {
  action: string;
  data: Record<string, any>;
  timestamp: string;
}

export async function triggerN8NWorkflow(
  action: string,
  data: Record<string, any>
): Promise<{ success: boolean; response?: any; error?: string }> {
  try {
    const payload: N8NWebhookPayload = {
      action,
      data,
      timestamp: new Date().toISOString(),
    };

    const response = await fetch(N8N_WEBHOOK_URL!, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return { success: false, error: errorText };
    }

    const result = await response.json();
    return { success: true, response: result };
  } catch (error) {
    console.error('n8n webhook error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// Specific workflow triggers
export async function triggerContentGeneration(topic: string, category: string) {
  return triggerN8NWorkflow('generate_content', { topic, category });
}

export async function triggerImageGeneration(prompt: string) {
  return triggerN8NWorkflow('generate_image', { prompt });
}

export async function triggerLinkedInPost(postId: string, content: string, imageUrl?: string) {
  return triggerN8NWorkflow('post_to_linkedin', { postId, content, imageUrl });
}

export async function triggerTrendsFetch() {
  return triggerN8NWorkflow('fetch_trends', {});
}

export async function triggerAnalyticsUpdate(postIds: string[]) {
  return triggerN8NWorkflow('update_analytics', { postIds });
}

// n8n Workflow JSON export for import
export const N8N_WORKFLOW_TEMPLATE = {
  name: 'Target Dial LinkedIn Automation',
  nodes: [
    {
      parameters: {
        httpMethod: 'POST',
        path: 'linkedin-post',
        responseMode: 'responseNode',
      },
      id: 'webhook-trigger',
      name: 'Webhook',
      type: 'n8n-nodes-base.webhook',
      position: [250, 300],
    },
    {
      parameters: {
        conditions: {
          string: [
            {
              value1: '={{$json.action}}',
              operation: 'equals',
              value2: 'generate_content',
            },
          ],
        },
      },
      id: 'switch-action',
      name: 'Switch Action',
      type: 'n8n-nodes-base.switch',
      position: [450, 300],
    },
    {
      parameters: {
        respondWith: 'json',
        responseBody: '={{ $json }}',
      },
      id: 'response',
      name: 'Response',
      type: 'n8n-nodes-base.respondToWebhook',
      position: [850, 300],
    },
  ],
  connections: {
    'webhook-trigger': {
      main: [[{ node: 'switch-action', type: 'main', index: 0 }]],
    },
    'switch-action': {
      main: [[{ node: 'response', type: 'main', index: 0 }]],
    },
  },
};
