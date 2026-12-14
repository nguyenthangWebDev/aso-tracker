import type { PainTopic } from '@aso/shared';

export const TOPIC_LABEL: Record<PainTopic, string> = {
  ads: 'Ads',
  subscription: 'Subscriptions & trials',
  bugs: 'Bugs & crashes',
  performance: 'Speed, battery & storage',
  ux: 'Confusing UI / hard to use',
  features: 'Missing features',
  content: 'Boring / repetitive content',
  login: 'Login & accounts',
  price: 'Price & value',
  privacy: 'Privacy & data',
  support: 'Support & refunds',
};

/** What a builder can learn from each complaint topic (rule-based, no AI). */
export const TOPIC_ADVICE: Record<PainTopic, string> = {
  ads: 'Users push back on ads: fewer interstitials, rewarded-only ads, or an affordable ad-free option can be a clear selling point.',
  subscription: 'Make trial and billing terms obvious before the paywall, and make cancelling easy — hidden renewals drive 1-star reviews.',
  bugs: 'Stability is a gap: a crash-free, well-tested first release would stand out from this app.',
  performance: 'Speed, battery or storage complaints: a lightweight, fast app is a differentiator here.',
  ux: 'Users find it confusing: a simpler onboarding and cleaner navigation is an opening.',
  features: 'People ask for features that are missing: list them from the reviews and ship the most requested first.',
  content: 'Content feels thin or repetitive: more variety and a steady stream of new content can win these users.',
  login: 'Sign-up and login friction: let people try the core feature before asking for an account.',
  price: 'Value-for-money complaints: a fairer price or a more generous free tier would resonate.',
  privacy: 'Privacy worries: ask for fewer permissions and say plainly what data you keep.',
  support: 'Support and refund complaints: fast, human replies and a clear refund path are an easy win.',
};
