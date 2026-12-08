// App ideas pages (/ideas, /ideas/google-play, /ideas/<store>/<slug>).
// Placeholders like {n} are filled with fmt() from i18n/config.
import { IDEA_SEEDS } from '@aso/shared';

export const ideas = {
  meta: {
    iosTitle: 'App ideas with real demand',
    iosDescription:
      'Scored app ideas for indie developers: niches on the App Store and Google Play with proven demand, weak competitors and room for newcomers. Updated weekly.',
    androidTitle: 'Google Play app ideas with real demand',
    androidDescription:
      'Scored Android app ideas for indie developers: Google Play niches with proven demand, weak competitors and room for newcomers. Updated weekly.',
    /** Detail page. {name} = keyword title, {keyword} = store search term, {store} = store name. */
    ideaTitle: '{name} app idea — demand, competitors & opportunity score ({store})',
    ideaDescription:
      'Is a {keyword} app worth building? Live {store} data on demand, the top 5 competitors, ratings and newcomers, scored 0–100 and updated weekly.',
    ideaFallbackTitle: 'App idea',
  },
  index: {
    eyebrow: 'For makers',
    title: 'App ideas with real demand',
    intro:
      "{n} indie-sized niches, scored every week from live {store} data: how much demand there is, whether new apps still break into the top 5, and how happy users are with today's options.",
    introNoCount:
      "Dozens of indie-sized niches, scored every week from live {store} data: how much demand there is, whether new apps still break into the top 5, and how happy users are with today's options.",
    storeLabel: 'Store',
    updated: 'US storefront · updated {date}',
  },
  method: {
    title: 'How the score works',
    intro: 'For each niche we look at the top 5 {store} results for its keyword (US storefront) and score 0–100:',
    /** Each bullet is "<strong>{part} ({max})</strong> — {text}"; part names come from common.scoreParts. */
    demand: 'median rating count of the top apps; 50K+ ratings is full marks.',
    newcomers: 'how many top apps launched in the last 18 months.',
    quality: 'how far the average rating is below 4.7★.',
    neglect: 'top apps without an update for 12+ months.',
    caps: 'Small niches are capped (under 300 ratings → 30, under 1,000 → 41), so they never show as Hot. Scores are a starting point for research, not a guarantee — validate with your own keyword tracking before you build.',
  },
  browser: {
    categoryLabel: 'Category',
    all: 'All',
    listLabel: 'Ideas',
    empty: 'Ideas are being collected — check back shortly.',
    scoreAria: 'Opportunity score {score} out of 100',
    competitors: 'Top {n} competitors',
    seeAnalysis: 'See the full analysis',
    /** Screen-reader suffix after "See the full analysis". */
    seeAnalysisSr: ' of {keyword}',
    showAll: 'Show all {n} ideas',
  },
  detail: {
    /** "{category} · {store} · {country}" */
    country: 'US',
    heading: '{name} app',
    score: 'Opportunity score',
    pending: 'This niche is being analysed — check back after the weekly update.',
    breakdownLabel: 'Score breakdown',
    why: 'Why this score',
    breakdown: 'Score breakdown',
    basedOn: 'Based on the top {n} results for “{keyword}”, updated {date}.',
    howItWorks: 'How it works',
    competitors: 'Top {n} competitors for “{keyword}”',
    colApp: 'App',
    colRating: 'Rating',
    colRatings: 'Ratings',
    colInstalls: 'Installs',
    colLaunched: 'Launched',
    colUpdated: 'Last update',
    sameIdea: 'Same idea on {store}',
    buildingTitle: 'Building a {keyword} app?',
    buildingBody: "Track “{keyword}” and your rivals' rankings every day — free during the beta.",
    cta: 'Start tracking — free',
    related: 'More {category} ideas',
    /** schema.org Article */
    ldHeadline: '{name} app idea: market analysis',
    ldAbout: '{keyword} apps on {store}',
  },
  /** One-line pitch per IDEA_SEEDS keyword. English is generated from the seeds; other locales translate each entry. */
  pitches: Object.fromEntries(IDEA_SEEDS.map((s) => [s.keyword, s.pitch])) as Record<string, string>,
};
