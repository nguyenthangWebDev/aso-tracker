// Pricing page (/pricing). Numbers come from PLANS via fmt() placeholders.
export const pricing = {
  meta: {
    title: 'Pricing — App Store & Google Play keyword rank tracking',
    /** {keywords} {apps} {competitors} {countries} {price} */
    description:
      'AppRank is free during the public beta: {keywords} keywords, {apps} apps and {competitors} competitors per app, with daily rank checks in {countries} countries. Pro will be ${price}/month.',
  },
  eyebrow: 'Pricing',
  title: 'Simple pricing for indie developers',
  lead: 'Start free in two minutes. No card, no SDK, no store credentials.',
  perMonth: '/ month',
  free: {
    name: 'Free beta',
    note: 'Everything is unlocked while AppRank is in public beta.',
    cta: 'Start free',
  },
  pro: {
    name: 'Pro',
    badge: 'Applies after the beta',
    note: 'Paid plans start after the beta. Today everything is free, and beta users will keep a discount.',
    cta: 'Available after the beta',
    ctaPaid: 'Start with Pro',
  },
  compare: {
    title: 'Compare plans',
    proLater: 'Pro (later)',
    feature: 'Feature',
    keywords: 'Tracked keywords',
    apps: 'Apps',
    competitors: 'Competitors per app',
    countries: 'Countries',
    checks: 'Rank checks',
    daily: 'Daily',
    alerts: 'Email alerts',
    history: 'History charts',
    days: '{n} days',
    charts: 'Top charts & app ideas',
  },
  faq: {
    title: 'Pricing questions',
    card: {
      q: 'Do I need a credit card?',
      a: 'No. The beta is free, and you sign in with your email or Google account.',
    },
    betaEnd: {
      q: 'What happens when the beta ends?',
      a: 'We will email you well in advance. Your apps, keywords and history stay, and beta users keep a discount on Pro. If you stay on Free, we keep tracking your oldest keywords up to the Free limit; nothing is deleted.',
    },
    cancel: {
      q: 'Can I cancel Pro at any time?',
      a: 'Yes. Cancel from the billing page and you keep Pro until the end of the period you paid for.',
    },
    payment: {
      q: 'How will payments work?',
      a: 'Payments are handled by Lemon Squeezy, our merchant of record, which also takes care of sales tax and VAT. We never see or store your card details.',
    },
  },
};
