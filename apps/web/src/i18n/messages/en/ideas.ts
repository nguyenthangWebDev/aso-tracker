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
    ideaTitle: '{name} app idea: demand & competitors ({store})',
    ideaDescription:
      'Is a {keyword} app worth building? Live {store} data on demand, the top 10 competitors, ratings and newcomers, scored 0–100 and updated weekly.',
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
  /** Data-driven market analysis on idea pages (packages/shared idea-analysis.ts). */
  analysis: {
    title: "Market analysis: “{keyword}” on {store}",
    lead: "Generated from the top {n} {store} search results for “{keyword}” in the US, updated {date}. Every figure comes from the store listings.",
    marketTitle: "Demand",
    market: "The top {n} apps have {total} ratings in total; the median app has {median}.",
    installs: "Together they show about {installs} installs on Google Play.",
    leader: "{name} is the biggest, with {count} ratings — {share}% of all ratings in the top {n}.",
    compTitle: "Competition",
    dominated: "One app dominates this search. Taking the top spot is unrealistic early on; aim for positions 3–10 and long-tail variants of the keyword.",
    moderate: "A few apps share most of the demand. There is space below the leaders if you bring something clearly different.",
    fragmented: "Demand is spread across many apps — no one owns this search, which makes it easier for a newcomer to win a share.",
    top3: "The three biggest apps hold {share}% of the ratings.",
    ageTitle: "Age and upkeep",
    age: "The median top app launched in {year}; the oldest in {oldest}.",
    newcomers: "{n}/{total} top apps launched in the last 18 months.",
    newcomersNone: "None of the top apps launched in the last 18 months.",
    upkeep: "{fresh}/{total} were updated in the last 3 months; {stale}/{total} have had no update for a year or more.",
    qualityTitle: "User satisfaction",
    quality: "{below}/{rated} rated apps sit below 4.5★.",
    qualityNone: "Not enough ratings in the top apps to judge satisfaction.",
    qualityAllHigh: "All {rated} rated top apps score 4.5★ or higher — users are already well served.",
    wordsTitle: "Words competitors put in their app names",
    wordsLead: "Besides “{keyword}”, at least two top apps use these words. They are candidates for your title, subtitle or keyword field:",
    tipsTitle: "How to enter this market",
    tips: {
      smallDemand: "Demand is small. Validate first (a landing page, a quick MVP) or combine this idea with a bigger neighbouring niche.",
      longTail: "Do not fight the leader on the main keyword: target longer phrases and specific use cases, and build ratings before going broad.",
      quality: "Many top apps are rated below 4.5★. Read their 1–2★ reviews: the recurring complaints are your feature list.",
      neglect: "Several leaders have not been updated for a year. A modern design, current OS features and frequent updates are a real edge here.",
      newcomers: "Recent apps already made it into the top results — the store is still rewarding new entrants for this search.",
      crowdedFresh: "Incumbents are well maintained and no newcomer got in recently. Expect a long climb; a sharp niche angle matters more than features.",
      nameWords: "Use the shared name words above in your metadata to match how the store already understands this search.",
      differentiate: "Competitors are well rated, so “better” is not enough. Pick a clear angle: a specific audience, no account, no ads, or a one-time price.",
    },
  },
  detail: {
    checkKeyword: "Check App Store ranks for “{keyword}”",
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
