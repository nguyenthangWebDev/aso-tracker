// Landing page (/). Placeholders like {n} are filled with fmt() from i18n/config.
import { BETA, COUNTRIES, PLANS } from '@aso/shared';
import { fmt } from '../../config';

const free = PLANS.free;
const pro = PLANS.pro;

export const home = {
  meta: {
    /** Full page title (no "· AppRank" suffix). {site} = site name. */
    title: '{site} — Daily keyword rank tracking for App Store & Google Play',
    description:
      'Track where your app ranks for every keyword on the App Store and Google Play, compare against competitors, and get an email when rankings move.',
  },
  /** schema.org SoftwareApplication description. */
  ldDescription: 'Daily keyword rank tracking for App Store and Google Play apps, with competitors, alerts, top charts and app ideas.',
  hero: {
    badgeBeta: 'Free public beta',
    badgeNew: 'New',
    badgeStores: 'App Store & Google Play',
    title: 'Know where your app ranks.',
    titleAccent: 'Every keyword, every day.',
    lead: "Keyword rank tracking for indie developers and small studios. Follow your rankings and your competitors' in {n} countries, and get an email the morning something moves.",
    ctaCheck: "Check your rank",
    ctaRising: "See rising apps",
    noteCheck: "Free App Store rank lookup, no sign-in needed.",
  },
  how: {
    eyebrow: 'How it works',
    title: 'Tracking in two minutes',
    steps: [
      { title: 'Paste your store link', body: 'App Store or Google Play. We fetch the name, icon and developer for you.' },
      { title: 'Add keywords & rivals', body: 'One keyword per line, any of {countries} countries. Attach up to {competitors} competitors.' },
      { title: 'Watch the trend', body: 'Ranks are checked every day. Charts fill in, and big moves land in your inbox.' },
    ],
  },
  explore: {
    title: "Explore the market",
    charts: { title: "Top charts", body: "See the leading apps by store, country and category.", link: "Open the charts" },
    ideas: { title: "App ideas", body: "Read demand, competition and the competitor list for each niche.", link: "Browse ideas" },
    opportunities: { title: "Improvement opportunities", body: "See what users complain about in each category.", link: "See the topics" },
  },
  mockup: {
    yourAppName: "Your app",
    example: "Example",
    appLine: "Keyword tracking · App Store",
    avgRank: 'Average rank',
    inTop10: 'In top 10',
    movedUp: 'Moved up today',
    keyword: 'Keyword',
    rank: 'Rank',
    change: 'Change',
  },
  pricing: {
    seeAll: 'Plans & pricing',
    eyebrow: 'Pricing',
    betaTitle: 'Free during the public beta',
    betaLead: 'No card, no trial clock. Early users keep a discount when paid plans arrive.',
    betaCta: 'Start tracking — free',
    perMonth: ' / month',
    startPro: 'Start with Pro',
    startFree: 'Start free',
    planNames: { free: free.name, pro: pro.name } as Record<string, string>,
  },
  /** Plan bullets (localized copies of PLANS[x].features, built from the plan numbers). */
  planFeatures: {
    free: BETA
      ? [
          fmt('{n} tracked keywords', { n: free.maxKeywords }),
          fmt('{n} apps (App Store or Google Play)', { n: free.maxApps }),
          fmt('{n} competitors per app', { n: free.maxCompetitorsPerApp }),
          fmt('Daily rank checks in {n} countries', { n: COUNTRIES.length }),
          'Email alerts',
          '90-day history charts',
        ]
      : [
          fmt('{n} tracked keywords', { n: free.maxKeywords }),
          free.maxApps === 1 ? '1 app' : fmt('{n} apps', { n: free.maxApps }),
          fmt('{n} competitors', { n: free.maxCompetitorsPerApp }),
          'Daily rank checks',
          'Email alerts',
        ],
    pro: [
      fmt('{n} tracked keywords', { n: pro.maxKeywords }),
      fmt('{n} apps', { n: pro.maxApps }),
      fmt('{n} competitors per app', { n: pro.maxCompetitorsPerApp }),
      'Daily rank checks',
      'Email alerts',
      '90-day history charts',
    ],
  } as Record<string, string[]>,
  faq: {
    title: 'Questions',
    sources: {
      q: 'Where do the rankings come from?',
      a: 'From the public search results of each store: the iTunes Search API for the App Store and Google Play search. We record the position of your app (top 200 on iOS, top 250 on Android) once a day. Results can differ slightly from what one person sees on their own phone.',
    },
    connect: {
      q: 'Do I need to connect App Store Connect or Google Play Console?',
      a: 'No. You only paste a public store link, so you can also track any competitor app.',
    },
    frequency: {
      q: 'How often are ranks updated?',
      a: 'Once a day, around 01:00 UTC. New keywords show “Pending” until the next check.',
    },
    free: {
      q: 'Is it really free?',
      aBeta: 'Yes — everything is free during the public beta, with generous limits. We will announce any paid plans well in advance, and beta users keep a discount.',
      a: 'There is a free plan with {n} keywords. Pro adds more keywords, apps and competitors.',
    },
    data: {
      q: 'What data do you store about me?',
      a: 'Only your email address (to sign you in and send alerts) and the apps and keywords you track. No names, phone numbers or card details — see the Privacy Policy.',
    },
  },
  rising: {
    homeTitle: "Rising apps",
    homeLead: "Apps with the strongest growth in today's store charts.",
    storeLabel: "Store",
    noteBoth: "Google Play installs are store estimates. The App Store has no install counts, so ratings per day are the growth signal.",
    perDay: "{n} installs/day",
    installs: "{n} installs",
    ratingsPerDay: "{n} ratings/day",
    ratings: "{n} ratings",
    seeAll: "All rising apps",
  },
};
