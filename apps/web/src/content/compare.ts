// Comparison pages (/compare/<slug>). English only.
// RULES: only facts that are public and consistently reported; describe competitors fairly,
// including when they are the better choice; date every check (CHECKED) and link their own
// pricing page. Never invent numbers. Update CHECKED when you re-verify.
import { BETA, PLANS } from '@aso/shared';
import type { Block } from '@/lib/prose';

export const COMPARE_CHECKED = 'December 2026';

export interface Competitor {
  slug: string;
  name: string;
  site: string;
  pricingUrl: string;
  /** One line: what the product is. */
  summary: string;
  /** Rows of the quick comparison: [AppRank, competitor]. */
  facts: {
    stores: [string, string];
    runsIn: [string, string];
    freeTracking: [string, string];
    price: [string, string];
    focus: [string, string];
  };
  chooseThem: string[];
  chooseUs: string[];
  body: Block[];
}

const US = {
  stores: 'App Store and Google Play',
  runsIn: 'Web browser; checks run in the cloud every day',
  freeTracking: 'Yes: free plan with daily keyword tracking',
  price: BETA ? `Free during the beta; Pro planned at $${PLANS.pro.priceMonthlyUsd}/month` : `Free plan; Pro $${PLANS.pro.priceMonthlyUsd}/month`,
  focus: 'Daily keyword ranks, competitor comparison, email alerts',
};

export const COMPETITORS: Competitor[] = [
  {
    slug: 'appfigures',
    name: 'Appfigures',
    site: 'https://appfigures.com',
    pricingUrl: 'https://appfigures.com/pricing',
    summary: 'An app analytics and intelligence platform: sales and download reports for your own apps, ASO tools, reviews and market estimates.',
    facts: {
      stores: [US.stores, 'App Store, Google Play and other stores'],
      runsIn: [US.runsIn, 'Web'],
      freeTracking: [US.freeTracking, 'Free plan for analytics; keyword tracking is on paid plans'],
      price: [US.price, 'Paid tiers from about $10/month to enterprise level; the keyword allowance depends on the tier'],
      focus: [US.focus, 'Analytics for your own apps, ASO, reviews, market intelligence'],
    },
    chooseThem: [
      'You want sales, downloads and revenue reports from your developer accounts in the same tool.',
      'You need download and revenue estimates for competitors.',
      'You want review management and ASO features in one subscription.',
    ],
    chooseUs: [
      'You mainly need to know where your app and your competitors rank, every day, on both stores.',
      'You want keyword tracking on a free plan, without connecting store accounts.',
      'You prefer a small, focused tool you can set up in two minutes.',
    ],
    body: [
      { h2: 'Two different jobs' },
      {
        p: 'Appfigures is a broad platform. Its core is reporting on your own apps (sales, downloads, revenue, reviews) plus ASO and market intelligence. AppRank does one job: daily keyword rank tracking for your apps and your competitors, with alerts when something moves.',
      },
      {
        p: 'If you already pay for Appfigures for its reports, its keyword tracking may be all you need. If you only want rankings, a dedicated tracker is simpler and cheaper.',
      },
      { h2: 'Keyword tracking' },
      {
        p: 'Both tools track ranks on the App Store and Google Play. In Appfigures, the number of tracked keywords depends on the paid tier. AppRank’s free plan includes daily tracking with competitor comparison; see [pricing](/pricing) for current limits.',
      },
      { h2: 'What AppRank doesn’t do' },
      {
        p: 'AppRank doesn’t import sales or download data, estimate competitors’ revenue, or manage reviews. If those matter to you, Appfigures (or a similar suite) is the better fit.',
      },
    ],
  },
  {
    slug: 'apptweak',
    name: 'AppTweak',
    site: 'https://www.apptweak.com',
    pricingUrl: 'https://www.apptweak.com/en/pricing',
    summary: 'A professional ASO and app marketing platform with keyword research, market intelligence and Apple Search Ads tools, aimed at growth teams and agencies.',
    facts: {
      stores: [US.stores, 'App Store and Google Play'],
      runsIn: [US.runsIn, 'Web'],
      freeTracking: [US.freeTracking, 'No free plan; a free trial is available'],
      price: [US.price, 'Self-serve plans from roughly $80–100/month; enterprise on quote'],
      focus: [US.focus, 'Keyword research and volume, ASO intelligence, Apple Search Ads'],
    },
    chooseThem: [
      'You need keyword search volume and difficulty data for research at scale.',
      'You run Apple Search Ads campaigns and want ASO and ads data together.',
      'You manage many apps or clients as a team or agency.',
    ],
    chooseUs: [
      'You already know your keywords and want to watch your rank on them every day.',
      'You are an indie developer and the budget for an ASO suite is hard to justify.',
      'You want competitor ranks and email alerts without a learning curve.',
    ],
    body: [
      { h2: 'Research suite vs. rank tracker' },
      {
        p: 'AppTweak is built for keyword research and market analysis: estimated search volume, difficulty, category insights and paid-search tooling. AppRank is built for monitoring: once you have a keyword list, it checks your rank and your competitors’ ranks every day and tells you when something changes.',
      },
      { h2: 'Cost' },
      {
        p: 'AppTweak has no free plan; its self-serve plans are priced for professional teams, with larger plans and an enterprise tier on top. AppRank has a free plan, and its paid plan is aimed at indie budgets. Check [AppTweak’s pricing page](https://www.apptweak.com/en/pricing) for current numbers.',
      },
      { h2: 'Using both' },
      {
        p: 'Some developers use a research tool during a trial or a one-month subscription to build a keyword list, then track that list over time with a lighter tool. AppRank also offers a [free App Store rank checker](/keyword-rank-checker) and [ASO guides](/guides/choose-keywords-for-your-app) for doing keyword research without paid data.',
      },
    ],
  },
  {
    slug: 'sensor-tower',
    name: 'Sensor Tower',
    site: 'https://sensortower.com',
    pricingUrl: 'https://sensortower.com/pricing',
    summary: 'An enterprise market intelligence platform with download and revenue estimates, advertising intelligence and audience data for publishers and investors.',
    facts: {
      stores: [US.stores, 'App Store and Google Play'],
      runsIn: [US.runsIn, 'Web'],
      freeTracking: [US.freeTracking, 'No self-serve free plan'],
      price: [US.price, 'No public price list; annual contracts through sales'],
      focus: [US.focus, 'Market intelligence: downloads, revenue, ads, audiences'],
    },
    chooseThem: [
      'You need market-wide download and revenue estimates for many apps and countries.',
      'You analyse competitors’ ad creatives and user acquisition.',
      'Your company has budget for an annual enterprise contract.',
    ],
    chooseUs: [
      'You need daily keyword rankings for your own apps and a few competitors.',
      'You want to start today, for free, without talking to sales.',
      'You are a solo developer or a small studio.',
    ],
    body: [
      { h2: 'Different leagues' },
      {
        p: 'Sensor Tower serves publishers, investors and large studios that need a picture of the whole market. It doesn’t publish prices; plans are sold as annual contracts. AppRank is a self-serve tool for developers who want to track their own keywords and a handful of competitors.',
      },
      { h2: 'Overlap' },
      {
        p: 'Both cover the App Store and Google Play and both can show where apps rank for keywords. Sensor Tower adds estimates of downloads and revenue, ad intelligence and much more. AppRank focuses on daily rank history, competitor comparison on your keywords and email alerts.',
      },
      { h2: 'Bottom line' },
      {
        p: 'If you need market intelligence, AppRank isn’t a replacement. If you were looking at Sensor Tower mainly to follow your keyword rankings, AppRank does that part for a fraction of the cost.',
      },
    ],
  },
  {
    slug: 'astro',
    name: 'Astro',
    site: 'https://tryastro.app',
    pricingUrl: 'https://tryastro.app',
    summary: 'A native Mac app for App Store keyword research and rank tracking, popular with indie iOS developers.',
    facts: {
      stores: [US.stores, 'App Store only'],
      runsIn: [US.runsIn, 'macOS app; ranks refresh while the app runs on your Mac'],
      freeTracking: [US.freeTracking, 'Limited free/demo option; paid license for full use'],
      price: [US.price, 'Single plan around $9/month, billed yearly'],
      focus: [US.focus, 'App Store keyword research and rank tracking'],
    },
    chooseThem: [
      'You only ship on the App Store and prefer a native Mac app.',
      'You want keyword popularity and difficulty scores while you research.',
      'You are happy to keep the app running on your Mac for daily updates.',
    ],
    chooseUs: [
      'You also ship on Google Play.',
      'You want checks to run every day in the cloud, even when your computer is off.',
      'You use Windows or Linux, or want to check ranks from your phone.',
    ],
    body: [
      { h2: 'Mac app vs. web app' },
      {
        p: 'Astro is a Mac app: your keywords live on your machine and ranks are refreshed while the app runs. AppRank is a web app: checks run on a schedule in the cloud, the history is there when you log in from any device, and email alerts reach you without opening anything.',
      },
      { h2: 'Stores' },
      {
        p: 'Astro covers the App Store. AppRank covers the App Store and Google Play, so cross-platform developers can follow both stores in one place.',
      },
      { h2: 'Research features' },
      {
        p: 'Astro is known for keyword research features such as popularity and difficulty scores. AppRank doesn’t estimate search volume today; it focuses on tracking the keywords you choose. Our [keyword guide](/guides/choose-keywords-for-your-app) shows a free way to build a list.',
      },
    ],
  },
];

export function getCompetitor(slug: string): Competitor | undefined {
  return COMPETITORS.find((c) => c.slug === slug);
}
