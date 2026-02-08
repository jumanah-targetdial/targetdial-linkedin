'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Settings,
  Linkedin,
  Key,
  Globe,
  Bell,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/components/ui/toaster';
import { useAppStore } from '@/store';
import { cn } from '@/lib/utils';

function SettingsContent() {
  const searchParams = useSearchParams();
  const { linkedInAuth, setLinkedInAuth } = useAppStore();

  const [isConnecting, setIsConnecting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [defaultTone, setDefaultTone] = useState('professional');
  const [defaultCategory, setDefaultCategory] = useState('voice_ai');
  const [timezone, setTimezone] = useState('America/New_York');

  // Check LinkedIn connection on mount
  useEffect(() => {
    checkLinkedInConnection();
  }, []);

  useEffect(() => {
    // Handle OAuth callback messages
    const success = searchParams.get('success');
    const error = searchParams.get('error');

    if (success) {
      toast({
        title: 'Success',
        description: success,
        variant: 'success',
      });
      // Refresh LinkedIn auth state
      checkLinkedInConnection();
    }

    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive',
      });
    }
  }, [searchParams]);

  const checkLinkedInConnection = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/settings?key=linkedin_auth');
      if (response.ok) {
        const data = await response.json();
        if (data && data.isConnected) {
          setLinkedInAuth({
            isConnected: true,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
            expiresAt: data.expiresAt,
            profileId: data.profileId,
            profileName: data.profileName,
          });
        } else {
          setLinkedInAuth({
            isConnected: false,
            accessToken: null,
            refreshToken: null,
            expiresAt: null,
            profileId: null,
            profileName: null,
          });
        }
      }
    } catch (error) {
      console.error('Error checking LinkedIn connection:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkedInConnect = async () => {
    setIsConnecting(true);
    try {
      const response = await fetch('/api/linkedin/auth');
      const { authUrl } = await response.json();
      window.location.href = authUrl;
    } catch (error) {
      toast({
        title: 'Connection failed',
        description: 'Could not initiate LinkedIn connection.',
        variant: 'destructive',
      });
      setIsConnecting(false);
    }
  };

  const handleDisconnectLinkedIn = async () => {
    // In production, you'd revoke the token and clear the stored credentials
    setLinkedInAuth({
      isConnected: false,
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      profileId: null,
      profileName: null,
    });

    toast({
      title: 'Disconnected',
      description: 'LinkedIn account has been disconnected.',
      variant: 'success',
    });
  };

  return (
    <AppLayout>
      <Header
        title="Settings"
        description="Configure your LinkedIn automation"
        showCreateButton={false}
      />

      <div className="p-6 max-w-4xl space-y-6">
        {/* LinkedIn Connection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Linkedin className="h-5 w-5 text-[#0A66C2]" />
                LinkedIn Connection
              </CardTitle>
              <CardDescription>
                Connect your LinkedIn account to publish posts directly
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/30">
                <div className="flex items-center gap-4">
                  <div
                    className={cn(
                      'flex h-12 w-12 items-center justify-center rounded-full',
                      linkedInAuth.isConnected
                        ? 'bg-green-500/20'
                        : 'bg-yellow-500/20'
                    )}
                  >
                    {linkedInAuth.isConnected ? (
                      <CheckCircle className="h-6 w-6 text-green-400" />
                    ) : (
                      <AlertCircle className="h-6 w-6 text-yellow-400" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">
                      {linkedInAuth.isConnected
                        ? 'Connected'
                        : 'Not Connected'}
                    </p>
                    {linkedInAuth.isConnected && linkedInAuth.profileName && (
                      <p className="text-sm text-muted-foreground">
                        {linkedInAuth.profileName}
                      </p>
                    )}
                    {linkedInAuth.isConnected && linkedInAuth.expiresAt && (
                      <p className="text-xs text-muted-foreground">
                        Token expires:{' '}
                        {new Date(linkedInAuth.expiresAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>

                {linkedInAuth.isConnected ? (
                  <Button variant="outline" onClick={handleDisconnectLinkedIn}>
                    Disconnect
                  </Button>
                ) : (
                  <Button
                    onClick={handleLinkedInConnect}
                    disabled={isConnecting}
                    className="gap-2"
                  >
                    {isConnecting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Linkedin className="h-4 w-4" />
                    )}
                    Connect LinkedIn
                  </Button>
                )}
              </div>

              {!linkedInAuth.isConnected && (
                <p className="mt-4 text-sm text-muted-foreground">
                  Note: You need to add your LinkedIn API credentials to the
                  environment variables before connecting.
                </p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* API Configuration */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5 text-primary" />
                API Configuration
              </CardTitle>
              <CardDescription>
                Configure your API keys for content and image generation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  OpenAI API Key
                </label>
                <div className="flex gap-2">
                  <Input
                    type="password"
                    value="sk-proj-****************************"
                    disabled
                    className="flex-1"
                  />
                  <Badge variant="success" className="self-center">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Configured
                  </Badge>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Ideogram API Key
                </label>
                <div className="flex gap-2">
                  <Input
                    type="password"
                    value="xUUY****************************"
                    disabled
                    className="flex-1"
                  />
                  <Badge variant="success" className="self-center">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Configured
                  </Badge>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  n8n Webhook URL
                </label>
                <div className="flex gap-2">
                  <Input
                    type="text"
                    value="https://n8n.dentals.targetdial.co/webhook/..."
                    disabled
                    className="flex-1"
                  />
                  <Badge variant="success" className="self-center">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Configured
                  </Badge>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                API keys are configured via environment variables for security.
                Edit the .env.local file to update them.
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Default Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-primary" />
                Default Settings
              </CardTitle>
              <CardDescription>
                Set default values for new posts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Default Tone
                  </label>
                  <Select value={defaultTone} onValueChange={setDefaultTone}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="conversational">Conversational</SelectItem>
                      <SelectItem value="educational">Educational</SelectItem>
                      <SelectItem value="impactful">Impactful</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Default Category
                  </label>
                  <Select value={defaultCategory} onValueChange={setDefaultCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="voice_ai">Voice AI</SelectItem>
                      <SelectItem value="agentic_ai">Agentic AI</SelectItem>
                      <SelectItem value="crm_integration">CRM Integration</SelectItem>
                      <SelectItem value="lead_generation">Lead Generation</SelectItem>
                      <SelectItem value="automation">Automation</SelectItem>
                      <SelectItem value="retail_ai">Retail AI</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  Timezone
                </label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="America/New_York">Eastern Time (EST)</SelectItem>
                    <SelectItem value="America/Chicago">Central Time (CST)</SelectItem>
                    <SelectItem value="America/Denver">Mountain Time (MST)</SelectItem>
                    <SelectItem value="America/Los_Angeles">Pacific Time (PST)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button className="w-full md:w-auto">Save Settings</Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* n8n Workflow */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <img
                  src="https://n8n.io/favicon.ico"
                  alt="n8n"
                  className="h-5 w-5"
                />
                n8n Workflow
              </CardTitle>
              <CardDescription>
                Manage your automation workflow
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/30">
                <div>
                  <p className="font-medium">Target Dial LinkedIn Automation</p>
                  <p className="text-sm text-muted-foreground">
                    Connected to: n8n.dentals.targetdial.co
                  </p>
                </div>
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={() => window.open('https://n8n.dentals.targetdial.co', '_blank')}
                >
                  <ExternalLink className="h-4 w-4" />
                  Open n8n
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </AppLayout>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SettingsContent />
    </Suspense>
  );
}
