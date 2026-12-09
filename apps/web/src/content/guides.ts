// ASO guides (/guides/<slug>). English only. Format: see lib/prose.ts.
// Keep claims accurate and hedged where Apple/Google don't document behaviour;
// bump `updated` when a guide changes.
import type { Block } from '@/lib/prose';

export interface Guide {
  slug: string;
  title: string;
  /** Meta description, ~150 characters. */
  description: string;
  /** One-paragraph summary shown under the title. */
  intro: string;
  published: string;
  updated: string;
  body: Block[];
  related: string[];
}

export const GUIDES: Guide[] = [
  {
    slug: 'track-app-keyword-rankings',
    title: 'How to track your app’s keyword rankings on the App Store and Google Play',
    description:
      'A practical guide to keyword rank tracking for indie developers: what a rank is, which keywords to track, how often to check and how to read the trends.',
    intro:
      'Most installs on both stores start with a search. If you don’t know where your app ranks for the words people type, you can’t tell whether a metadata change helped or hurt. This guide shows how to set up rank tracking that answers that question with very little work.',
    published: '2026-12-09',
    updated: '2026-12-09',
    related: ['choose-keywords-for-your-app', 'why-app-ranking-dropped', 'app-store-keyword-field'],
    body: [
      { h2: 'What a keyword rank actually is' },
      {
        p: 'A keyword rank is your app’s position in the store’s search results for one search term, in one country, at one moment. “#4 for habit tracker in the US” means three apps appear above yours when someone in the United States searches for “habit tracker”.',
      },
      {
        p: 'Three details matter. Ranks are **per country**: the same keyword can put you at #4 in the US and #40 in the UK. Ranks are **per store**: App Store and Google Play use different algorithms and different metadata. And ranks **move every day**, because competitors ship updates, ratings change and the stores adjust their algorithms.',
      },
      { h2: 'Why positions 1–10 matter most' },
      {
        p: 'On a phone, the first few results take most of the attention. Results past roughly the top 10 are seen only by people who keep scrolling, so moving from #25 to #8 usually matters far more than moving from #120 to #60. Track deep positions anyway: a keyword climbing from #150 to #45 is an early sign that your metadata is working.',
      },
      { h2: 'Choose what to track' },
      { p: 'Start with 15–30 keywords per app and country. A good list mixes three kinds of terms:' },
      {
        ul: [
          '**Core terms** that describe what the app is: “habit tracker”, “budget planner”, “pdf scanner”.',
          '**Long-tail terms** with clearer intent and fewer competitors: “habit tracker with widgets”, “budget app for couples”.',
          '**Brand and competitor terms**: your own app name (you should be #1) and the names of the apps you compete with.',
        ],
      },
      {
        p: 'If you don’t have a list yet, read [how to choose keywords for a new app](/guides/choose-keywords-for-your-app) first, then check a few candidates with the free [App Store keyword rank checker](/keyword-rank-checker).',
      },
      { h2: 'Track competitors on the same keywords' },
      {
        p: 'Your own rank only tells half the story. If you drop from #5 to #9 while a competitor jumps from #12 to #3, the cause is probably their update, not a problem on your side. Pick two to five apps that target the same users and track them on exactly the same keywords and countries.',
      },
      { h2: 'How often to check' },
      {
        p: 'Once a day is the right rhythm for almost every indie app. Ranks change during the day too, but hourly checks mostly show noise. What you want is a daily series long enough to see trends: 30 days to judge a metadata change, 90 days to see seasonality.',
      },
      {
        tip: 'Change one thing at a time. If you update the title, subtitle and screenshots in the same release, a rank change can’t be traced back to any one of them.',
      },
      { h2: 'Reading the trend' },
      {
        ul: [
          '**Ignore single-day moves of a few positions.** They are normal and often reverse the next day.',
          '**Look at the 7-day direction** after any release. Metadata changes usually take several days to settle on the App Store.',
          '**Compare with competitors** before reacting. If everyone moved, the store probably changed something.',
          '**Watch for keywords leaving the top 200/250 entirely.** That usually means the term is no longer in your metadata, or the store stopped associating it with your app.',
        ],
      },
      { h2: 'Doing it by hand vs. using a tracker' },
      {
        p: 'You can search on a phone and count, but personalised results, location and the time it takes make this unreliable beyond a handful of keywords. A rank tracker runs the same searches every day from a neutral position and keeps the history for you.',
      },
      {
        p: '[AppRank](/) does this for both stores in 48 countries: it checks your keywords once a day, draws 30- and 90-day charts, compares up to five competitors per app and emails you when a rank moves by five places or enters or leaves the top 10. There’s a [free plan](/pricing).',
      },
      { h2: 'A simple weekly routine' },
      {
        ol: [
          'Open your rank charts once a week and note the biggest movers, up and down.',
          'For each big drop, check whether a competitor rose on the same keyword.',
          'Write down what you changed in each release, with the date, so you can match it to the charts later.',
          'Every month, drop keywords you’ll never realistically rank for and add new long-tail candidates.',
        ],
      },
    ],
  },
  {
    slug: 'app-store-keyword-field',
    title: 'The App Store keyword field: how to use your 100 characters',
    description:
      'How Apple’s 100-character keyword field works with your app name and subtitle, what to put in it, what to leave out and how to localize it.',
    intro:
      'On the App Store, three fields carry almost all of your search relevance: the app name, the subtitle and the hidden keyword field. The keyword field is the one most developers fill in once and forget. Used well, it lets you rank for dozens of extra search terms.',
    published: '2026-12-09',
    updated: '2026-12-09',
    related: ['app-store-vs-google-play-aso', 'choose-keywords-for-your-app', 'track-app-keyword-rankings'],
    body: [
      { h2: 'The fields that count for search' },
      {
        table: {
          head: ['Field', 'Limit', 'Visible to users', 'Used for search'],
          rows: [
            ['App name', '30 characters', 'Yes', 'Yes, strongest signal'],
            ['Subtitle', '30 characters', 'Yes', 'Yes'],
            ['Keyword field', '100 characters', 'No', 'Yes'],
            ['Promotional text', '170 characters', 'Yes', 'No'],
            ['Description', '4,000 characters', 'Yes', 'No (on the App Store)'],
          ],
        },
      },
      {
        p: 'Apple documents the name, subtitle and keywords as the metadata used for search. The description sells the app to people who already found it, but it isn’t a place to put keywords on the App Store. Google Play is different, see [App Store vs Google Play ASO](/guides/app-store-vs-google-play-aso).',
      },
      { h2: 'How Apple combines the words' },
      {
        p: 'The App Store can match a search phrase using words from different fields. If your name contains “Habit” and your keyword field contains `tracker`, you can still appear for “habit tracker”. That has two consequences:',
      },
      {
        ul: [
          '**Don’t repeat words** that are already in your app name or subtitle. Repeating them wastes characters.',
          '**Use single words rather than phrases.** `habit,tracker,routine` covers more combinations than `habit tracker,daily routine`.',
        ],
      },
      { h2: 'Format the field efficiently' },
      {
        ul: [
          'Separate words with commas, without spaces after them: `routine,streak,goals,reminder`.',
          'Use the singular or the plural form of a word, not both; most developers pick the form people actually search.',
          'Leave out your company name and the word “app”. Many ASO practitioners also skip the category name, since your app is already listed in it.',
          'Don’t use competitor brand names or trademarks you don’t own. App Review can reject the update, and it can create legal problems.',
          'Numbers can be written as digits to save space: `2fa` rather than `two factor`.',
        ],
      },
      { h2: 'Pick words by relevance first, volume second' },
      {
        p: 'It’s tempting to fill the field with the most popular words in your category. If those searches are dominated by apps with hundreds of thousands of ratings, you’ll sit at #150 and get nothing. A word that puts you in the top 10 for a smaller audience is worth more. Check where you rank today for each candidate with the [free rank checker](/keyword-rank-checker) before spending characters on it.',
      },
      { h2: 'Localize the field for every market you care about' },
      {
        p: 'Each App Store localization has its own name, subtitle and keyword field. A Spanish (Mexico) localization gives you another 100 characters in Spanish, and translating your keywords word for word is rarely the best result: people in each market search with their own terms.',
      },
      {
        p: 'It is also widely reported that some storefronts index more than one localization. The often-quoted example is the US App Store, which is said to read both English (U.S.) and Spanish (Mexico) metadata. Apple doesn’t publish a full list, so treat this as a bonus to test, and watch your ranks after the change.',
      },
      { h2: 'Changing keywords takes a new version' },
      {
        p: 'You can edit the keyword field only when you submit a new version of the app. Plan keyword updates together with releases, change a limited set of words at a time, and give each change one to two weeks before judging it. Daily [rank tracking](/guides/track-app-keyword-rankings) makes the result obvious.',
      },
      { h2: 'Checklist' },
      {
        ol: [
          'List 40–60 candidate words from your features, reviews and competitors’ names and subtitles.',
          'Remove every word already in your app name and subtitle.',
          'Check where you rank today for the most important candidates.',
          'Fill the 100 characters with single words, commas, no spaces.',
          'Ship with a release, then track the words daily for two weeks.',
        ],
      },
    ],
  },
  {
    slug: 'app-store-vs-google-play-aso',
    title: 'App Store vs Google Play ASO: what each store reads for search',
    description:
      'The metadata App Store and Google Play use for search, their character limits, how fast changes apply and what that means for your keyword strategy.',
    intro:
      'The two stores look similar from the outside, but they read your listing very differently. A keyword plan that works on the App Store can be half wasted on Google Play, and the other way round.',
    published: '2026-12-09',
    updated: '2026-12-09',
    related: ['app-store-keyword-field', 'why-app-ranking-dropped', 'track-app-keyword-rankings'],
    body: [
      { h2: 'Side by side' },
      {
        table: {
          head: ['', 'App Store', 'Google Play'],
          rows: [
            ['Title', 'App name, 30 characters', 'Title, 30 characters'],
            ['Second line', 'Subtitle, 30 characters', 'Short description, 80 characters'],
            ['Hidden keywords', 'Keyword field, 100 characters', 'None'],
            ['Long description', 'Not used for search', 'Full description, 4,000 characters, used for search'],
            ['Changing text', 'With a new app version', 'Listing edit, reviewed without a new release'],
          ],
        },
      },
      { h2: 'App Store: three short fields do the work' },
      {
        p: 'On the App Store, the name, subtitle and [keyword field](/guides/app-store-keyword-field) carry your relevance. That’s only 160 characters, so every word must earn its place: no repetition across fields, single words in the keyword field, and your most important term in the name if it reads naturally.',
      },
      { h2: 'Google Play: the description matters' },
      {
        p: 'Google Play has no hidden keyword field. Instead it reads your title, short description and full description. Write the full description for people first, and mention your important terms naturally where they fit, especially early in the text. Repeating a word dozens of times doesn’t help and can break Google Play’s metadata policy.',
      },
      { h2: 'Policy differences that affect keywords' },
      {
        ul: [
          'Google Play’s metadata policy doesn’t allow titles, icons or developer names that suggest store performance or promotions, such as “#1”, “top”, “best” or “free”, and it restricts emoji and all-caps text in titles.',
          'Both stores reject metadata that uses other companies’ trademarks or names in a misleading way.',
          'Both stores evaluate the listing as a whole: a title stuffed with keywords may get more impressions but fewer installs, which can hurt rankings later.',
        ],
      },
      { h2: 'Ratings, installs and engagement' },
      {
        p: 'Neither store publishes its ranking formula. Both are widely understood to weigh how users respond to your listing: download velocity, ratings and reviews, and on Google Play signals such as uninstalls and app quality (crashes, ANRs). Metadata gets you considered for a search; user response decides how high you stay.',
      },
      { h2: 'What it means in practice' },
      {
        ol: [
          'Keep one keyword list, but write it into each store differently: compact single words for the App Store keyword field, natural sentences for the Google Play description.',
          'Expect Google Play changes to show up sooner, since they don’t wait for an app release.',
          'Track the same keywords on both stores. Ranking well on one and poorly on the other usually points to a metadata gap on the weaker store.',
        ],
      },
      {
        p: 'AppRank tracks keywords on both stores side by side, see [how to track keyword rankings](/guides/track-app-keyword-rankings).',
      },
    ],
  },
  {
    slug: 'why-app-ranking-dropped',
    title: 'Why did my app’s keyword ranking drop? Common causes and what to do',
    description:
      'A checklist for sudden App Store and Google Play ranking drops: your releases, competitors, algorithm updates, ratings, seasonality and data artifacts.',
    intro:
      'A keyword you’ve held for weeks suddenly falls ten places. Before rewriting your metadata, work through the likely causes in order. Most drops have a boring explanation, and some fix themselves.',
    published: '2026-12-09',
    updated: '2026-12-09',
    related: ['track-app-keyword-rankings', 'app-store-vs-google-play-aso', 'app-store-keyword-field'],
    body: [
      { h2: '1. Is it a real drop?' },
      {
        p: 'Check more than one day. Ranks move by a few places daily, and a one-day dip often reverses. Also check the country: a drop in one storefront with stable ranks elsewhere has a different cause from a drop everywhere.',
      },
      { h2: '2. Did you just ship a release or a metadata change?' },
      {
        p: 'If you changed the name, subtitle or keyword field (App Store) or the title or descriptions (Google Play), the drop may be the direct result: a removed word no longer matches, or the new wording is less relevant. Compare the date of the drop with your release notes. On the App Store, ranks often wobble for a few days after any new version, even when the keywords didn’t change.',
      },
      { tip: 'Keep a simple changelog of metadata edits with dates. It turns a guessing game into a two-minute check.' },
      { h2: '3. Did a competitor move up?' },
      {
        p: 'Look at the apps that now rank above you. If one of them jumped on the same day, it may have shipped new metadata, started an ad campaign or been featured. Your app didn’t get worse; someone else got better. Tracking two to five competitors on the same keywords shows this immediately.',
      },
      { h2: '4. Did everyone move?' },
      {
        p: 'When many apps across a keyword reshuffle at once, the store has likely changed its algorithm. These shifts sometimes partially revert within days. Avoid big metadata changes until the results settle; you’d be optimising for a moving target.',
      },
      { h2: '5. Ratings and reviews' },
      {
        p: 'A wave of negative reviews after a buggy release can push your app down, and on Google Play, stability problems such as crashes and ANRs are known to affect visibility. Check your average rating over the last few weeks, not just the lifetime number.',
      },
      { h2: '6. Seasonality' },
      {
        p: 'Some keywords follow the calendar: fitness in January, tax apps in spring, shopping lists before holidays. Seasonal apps enter and leave the results around you. Ninety days of history makes these patterns visible.',
      },
      { h2: '7. The keyword left your metadata' },
      {
        p: 'If an app disappears from the top 200 entirely for a keyword, the most common reason is that the word is no longer in its metadata, or the store no longer associates it with the app. Re-check every field, including localizations that the storefront may also index.',
      },
      { h2: '8. A data artifact' },
      {
        p: 'Rank trackers read search results through public interfaces that can order a few apps differently from what a specific person sees in the store. A single odd reading, or a gap on one day, is usually a data artifact rather than a real change. Trust the trend over several days.',
      },
      { h2: 'What to do next' },
      {
        ol: [
          'Wait at least three to five days unless you can tie the drop to a specific change.',
          'If you caused it, revert or adjust the one change most likely responsible, and track again.',
          'If a competitor caused it, study what they changed and decide whether a different long-tail keyword is a better use of your space.',
          'Set up alerts so you hear about large moves the day they happen instead of weeks later.',
        ],
      },
      {
        p: 'AppRank emails you when a tracked keyword moves five places or more, or enters or leaves the top 10, and shows competitors on the same chart. Learn more in [how to track keyword rankings](/guides/track-app-keyword-rankings).',
      },
    ],
  },
  {
    slug: 'choose-keywords-for-your-app',
    title: 'How to choose keywords for a new app (without paid tools)',
    description:
      'A free, step-by-step method to build a keyword list for a new iOS or Android app: brainstorm, use store autocomplete, study competitors and test where you can rank.',
    intro:
      'You don’t need an expensive ASO suite to pick good keywords for a first release. You need a structured list, a way to see who already ranks for each term, and the discipline to choose terms you can realistically win.',
    published: '2026-12-09',
    updated: '2026-12-09',
    related: ['app-store-keyword-field', 'track-app-keyword-rankings', 'app-store-vs-google-play-aso'],
    body: [
      { h2: 'Step 1: describe the app the way users would' },
      {
        p: 'Write down what a user would type if they didn’t know your app existed. Start from the problem, not the feature names: “split bills with friends”, “track water intake”, “scan receipts”. Add the obvious nouns and verbs, then synonyms. Aim for 40–60 raw candidates.',
      },
      { h2: 'Step 2: use the stores’ own suggestions' },
      {
        p: 'Type the start of each candidate into the App Store and Google Play search boxes and note the autocomplete suggestions. They reflect what people actually search. Do this on a device set to each country you care about; suggestions differ by market and language.',
      },
      { h2: 'Step 3: read competitors’ listings' },
      {
        p: 'Search for your main terms and open the top apps. Their names, subtitles and short descriptions show which words the category agrees on. Reviews are even better: users describe the app in their own words, and those phrases often make excellent long-tail keywords.',
      },
      {
        p: 'Browsing the [top charts](/top-charts) for your category and country, and the data-driven [app ideas](/ideas) pages, also shows how crowded a niche is.',
      },
      { h2: 'Step 4: check who ranks today' },
      {
        p: 'For each serious candidate, look at the current top results. The [free App Store rank checker](/keyword-rank-checker) shows the top 200 apps for any keyword in 48 countries, with their rating counts. Ask two questions:',
      },
      {
        ul: [
          '**Is this search about my kind of app?** If the results are games and you make a finance tool, the keyword is a poor fit however popular it is.',
          '**Can I compete?** If every app in the top 10 has hundreds of thousands of ratings, a new app won’t break in soon. Look for terms where the top 10 includes apps with a few hundred or a few thousand ratings.',
        ],
      },
      { h2: 'Step 5: sort into three buckets' },
      {
        table: {
          head: ['Bucket', 'What it is', 'Where it goes'],
          rows: [
            ['Primary (2–3)', 'Most relevant terms you can realistically reach the top 10 for', 'App name and subtitle / Play title and short description'],
            ['Secondary (10–20)', 'Relevant long-tail terms with weaker competition', 'App Store keyword field / Play full description'],
            ['Watch list', 'Big, competitive terms', 'Track only; target later as ratings grow'],
          ],
        },
      },
      { h2: 'Step 6: write the metadata' },
      {
        p: 'On the App Store, put primary terms in the name or subtitle and pack secondary words into the keyword field, following the rules in [the keyword field guide](/guides/app-store-keyword-field). On Google Play, use the title and short description for primary terms and work secondary terms naturally into the full description.',
      },
      { h2: 'Step 7: track, learn, repeat' },
      {
        p: 'Add the whole list, including the watch list, to a rank tracker on launch day. After two to four weeks you’ll see which words you actually rank for. Replace the ones that went nowhere with new long-tail candidates in your next release. That loop, more than any single clever keyword, is what grows search traffic.',
      },
      {
        p: 'AppRank tracks keywords on both stores and has a free plan. [Start tracking](/login) or read [how to track keyword rankings](/guides/track-app-keyword-rankings).',
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
