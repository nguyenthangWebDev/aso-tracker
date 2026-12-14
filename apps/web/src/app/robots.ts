import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';

// Crawlers that collect data to train AI models: blocked from the whole site.
// AI *search* bots (OAI-SearchBot, ChatGPT-User, PerplexityBot…) are NOT listed: they fall under '*'
// and stay allowed, because they send visitors from ChatGPT/Perplexity answers.
export const AI_TRAINING_BOTS = [
  'GPTBot',
  'ClaudeBot',
  'anthropic-ai',
  'CCBot',
  'Meta-ExternalAgent',
  'FacebookBot',
  'Bytespider',
  'Google-Extended',
  'Applebot-Extended',
  'cohere-training-data-crawler',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard', '/apps/', '/billing', '/account', '/auth/', '/api/', '/login', '/*/login'],
      },
      { userAgent: AI_TRAINING_BOTS, disallow: '/' },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
